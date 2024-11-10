import {
  revalidateChat,
  revalidateFeed,
  revalidateTeamFeed,
} from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Message } from "@/types/common";
import {
  ChatKind,
  ExtendedMessage,
  MessageChunk,
  MessageInsert,
  Model,
} from "@aleria/db";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";

export { type MessageChunk } from "@aleria/db";

export type DbOrClientMessage =
  | ExtendedMessage
  | {
      id: string;
      content?: string | null;
      role: string;
      userId?: string | null;
      chatId?: string | null;
    };

export type Attachment = { preview: string; name: string };

type ChatOptions = {
  chatId: string | null;
  userId?: string;
  isVoiceActivated?: boolean;
  isActionsEnabled?: boolean;
  model: Model;
  feed?: boolean;
  teamId?: string;
  chatKind?: ChatKind | null;

  initialMessages: ExtendedMessage[];

  onStart?: () => void;
  onToken?: (token: string) => void;
  onFinish?: (message: Message) => void;
};
// THIS IS OLD AND NOT USED, ONLY HERE FOR REFERENCE, YOU CAN DELETE IT EASILY
export const useChat = ({
  chatId,
  userId,
  model = "aleria",
  feed,
  teamId,
  initialMessages,
  onStart,
  onFinish,
  onToken,
  chatKind,
}: ChatOptions) => {
  const [messages, setMessages] =
    useState<DbOrClientMessage[]>(initialMessages);

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useSocketOn(
    "message_new",
    (message) => {
      if (
        (feed && message.chatId === null) ||
        chatId === message.chatId ||
        teamId === message.teamId
      ) {
        const messageToUpdateIndex = messages.findIndex(
          (msg) => msg.id === message.id,
        );

        if (messageToUpdateIndex > -1) {
          setMessages((oldMessages) => {
            const messages = [...oldMessages];

            messages[messageToUpdateIndex] = message;

            return messages;
          });
        } else {
          setMessages((oldMessages) =>
            oldMessages.some((msg) => msg.id === message.id)
              ? oldMessages
              : [...oldMessages, message],
          );
        }
      }
    },
    [messages],
  );

  useSocketOn("message_stream-started", (payload) => {
    if (
      (feed && payload.chatId === null) ||
      chatId === payload.chatId ||
      teamId
    ) {
      setMessages((oldMessages) => [
        ...oldMessages,
        {
          id: payload.id,
          content: "",
          role: "assistant",
          userId,
          chatId,
        },
      ]);
    }

    onStart?.();
  });

  useSocketOn("message_stream-chunk", (chunk: MessageChunk) => {
    if (
      (chatId && chunk.chatId === chatId) ||
      (feed && chunk.chatId === null) ||
      teamId
    ) {
      onToken?.(chunk.token);
      setLoading(true);

      setMessages((oldMessages) => {
        const messages = [...oldMessages];

        const messageToUpdateIndex = messages.findIndex(
          (message) => message.id === chunk.id,
        );

        if (messageToUpdateIndex > -1) {
          const messageToUpdate = messages[messageToUpdateIndex];

          messages[messageToUpdateIndex] = {
            ...messageToUpdate,
            content: chunk.acc,
            role: chunk.role,
          };

          return messages;
        }

        return oldMessages;
      });
    }
  });

  useSocketOn("message_stream-finish", (payload) => {
    if (onFinish) onFinish(payload);
    setLoading(false);
    if (teamId) {
      revalidateTeamFeed(teamId);
    }
    if (chatId) {
      revalidateChat(chatId);
    }
    revalidateFeed();
  });

  const [isLoading, setLoading] = useState<boolean>(false);

  const send = useCallback(
    (message: MessageInsert) => {
      setLoading(true);

      const payload = {
        ...message,
        withActions: true,
        feed,
        teamId,
        chatKind,
        attachments: attachments.map(({ name }) => name),
      };
      socket?.emit("message_send", payload);
      setAttachments([]);
    },
    [model, feed, teamId, chatKind, attachments, socket],
  );

  const handleSubmit = useCallback(
    (input: string) => {
      const message = {
        id: nanoid(),
        content: input,
        role: "user",
        userId,
        chatId,
        model,
      };

      const newMessages = [...messages, message];

      setMessages(newMessages);
      send(message);
    },
    [chatId, messages, model, send, userId],
  );

  const stop = useCallback(() => {
    socket?.emit("stop_stream", { chatId });
    setLoading(false);
  }, [chatId, socket]);

  return {
    isConnected,
    messages,
    handleSubmit,
    stop,
    isLoading,
    setMessages,
    attachments,
    setAttachments,
  };
};
