import { revalidateAgent, revalidateFeed } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { GroupedMessages, Message } from "@/types/common";
import { MessageType, Model } from "@aleria/db";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";

export type MessageChunk = {
  id: string;
  agentId?: string;
  workspaceId?: string;
  token: string;
  role: string;
};

type ChatOptions = {
  agentId?: string;
  userId: string;
  isVoiceActivated?: boolean;
  isActionsEnabled?: boolean;
  model?: Model;
  feed?: boolean;

  initialMessages: GroupedMessages;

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
  const [messages, setMessages] = useState<GroupedMessages>(initialMessages);
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // useSocketOn("message_new", () => {
  //   if (agentId) {
  //     revalidateAgent(agentId);
  //   }

  //   revalidateFeed();
  // });

  useSocketOn("message_stream-started", (chunk: MessageChunk) => {
    console.debug("stream-started", { chunk });

    if (agentId && chunk.agentId === agentId) {
      revalidateAgent(agentId);
      onStart?.();
    }
    revalidateFeed();
  });

  useSocketOn("message_stream-chunk", (chunk: MessageChunk) => {
    if ((agentId && chunk.agentId === agentId) || feed) {
      onToken?.(chunk.token);

      setMessages((oldMessages: GroupedMessages) => {
        const messages = [...oldMessages];

        const todayGroupIndex = messages.findIndex(
          (dateGroup) => dateGroup.date === "Today",
        );

        if (todayGroupIndex > -1) {
          const todayMessages = [...messages[todayGroupIndex].messages];

          const messageToUpdateIndex = todayMessages.findIndex(
            (message) => message.id === chunk.id,
          );

          if (messageToUpdateIndex > -1) {
            const messageToUpdate = todayMessages[messageToUpdateIndex];

            todayMessages[messageToUpdateIndex] = {
              ...messageToUpdate,
              content: messageToUpdate.content + chunk.token,
              role: chunk.role,
            };

            messages[todayGroupIndex] = {
              ...messages[todayGroupIndex],
              messages: todayMessages,
            };

            return messages;
          }
        }

        return oldMessages;
      });
    }
  });

  useSocketOn("message_stream-finish", (payload: MessageType) => {
    if (onFinish) onFinish(payload);
    setLoading(false);
    if (agentId) {
      revalidateAgent(agentId);
    }
    revalidateFeed();
  });

  const [isLoading, setLoading] = useState<boolean>(false);

  const send = useCallback(
    (message: string, role: string = "user") => {
      setLoading(true);

      const payload = {
        agentId,
        model,
        message,
        role,
        withActions: model === "aleria",
        feed,
      };

      socket?.emit?.("message_send", payload);
    },
    [agentId, model, socket, feed],
  );

  const handleSubmit = useCallback(
    (message: string) => {
      const newMessages = [
        ...messages,
        {
          id: nanoid(),
          content: message,
          role: "user",
          status: "stopped",
          userId,
        },
      ];

      setMessages(newMessages as GroupedMessages);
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
