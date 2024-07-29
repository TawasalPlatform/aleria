import { revalidateAgent, revalidateFeed } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Message } from "@/types/common";
import { ExtendedMessage, MessageInsert, Model } from "@aleria/db";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";

export type MessageChunk = {
  id: string;
  acc: string;
  agentId?: string;
  workspaceId?: string;
  token: string;
  role: string;
};

export type DbOrClientMessage =
  | ExtendedMessage
  | {
      id: string;
      content?: string | null;
      role: string;
      userId?: string | null;
      agentId?: string | null;
    };

type ChatOptions = {
  agentId: string | null;
  userId?: string;
  isVoiceActivated?: boolean;
  isActionsEnabled?: boolean;
  model: Model;
  feed?: boolean;

  initialMessages: ExtendedMessage[];

  onStart?: () => void;
  onToken?: (token: string) => void;
  onFinish?: (message: Message) => void;
};

export const useChat = ({
  agentId,
  userId,
  model = "aleria",
  feed,
  initialMessages,
  onStart,
  onFinish,
  onToken,
}: ChatOptions) => {
  const [messages, setMessages] =
    useState<DbOrClientMessage[]>(initialMessages);

  const { socket, isConnected } = useSocket();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useSocketOn(
    "message_new",
    (message: Message) => {
      if ((feed && message.agentId === null) || agentId === message.agentId) {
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
          setMessages((oldMessages) => [...oldMessages, message]);
        }
      }
    },
    [messages],
  );

  useSocketOn(
    "message_stream-started",
    (payload: { agentId?: string; id: string }) => {
      console.debug("stream-started", { chunk: payload });

      if ((feed && payload.agentId === null) || agentId === payload.agentId) {
        setMessages((oldMessages) => [
          ...oldMessages,
          {
            id: payload.id,
            content: "",
            role: "assistant",
            userId,
            agentId,
          },
        ]);
      }

      onStart?.();
    },
  );

  useSocketOn("message_stream-chunk", (chunk: MessageChunk) => {
    if ((agentId && chunk.agentId === agentId) || feed) {
      onToken?.(chunk.token);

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

  useSocketOn("message_stream-finish", (payload: ExtendedMessage) => {
    if (onFinish) onFinish(payload);
    setLoading(false);
    if (agentId) {
      revalidateAgent(agentId);
    }
    revalidateFeed();
  });

  const [isLoading, setLoading] = useState<boolean>(false);

  const send = useCallback(
    (message: MessageInsert) => {
      setLoading(true);

      const payload = {
        ...message,
        withActions: model === "aleria",
        feed,
      };

      socket?.emit("message_send", payload);
    },
    [agentId, model, socket, feed],
  );

  const handleSubmit = useCallback(
    (input: string) => {
      const message = {
        id: nanoid(),
        content: input,
        role: "user",
        userId,
        agentId,
        model,
      };

      const newMessages = [...messages, message];

      setMessages(newMessages);
      send(message);
    },
    [messages, send, userId],
  );

  return {
    isConnected,
    messages,
    handleSubmit,
    isLoading,
    setMessages,
  };
};
