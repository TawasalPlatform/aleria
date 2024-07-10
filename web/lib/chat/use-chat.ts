import { revalidateAgent, revalidateFeed } from "@/lib/chat/revalidate";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Message } from "@/types/common";
import { ExtendedMessage, Model } from "@aleria/db";
import { formatISO } from "date-fns";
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
  agentId: string | null;
  userId: string;
  isVoiceActivated?: boolean;
  isActionsEnabled?: boolean;
  model?: Model;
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
  const [messages, setMessages] = useState(initialMessages);
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useSocketOn("message_new", () => {
    if (agentId) {
      revalidateAgent(agentId);
    }

    revalidateFeed();
  });

  useSocketOn(
    "message_stream-started",
    (payload: { agentId?: string; id: string }) => {
      console.debug("stream-started", { chunk: payload });

      if ((feed && payload.agentId === null) || agentId === payload.agentId) {
        console.log({ onStartId: payload.id });

        setMessages((oldMessages) => [
          ...oldMessages,
          {
            id: payload.id,
            content: "",
            role: "assistant",
            userId,
            agentId,
            timestamp: formatISO(Date.now()),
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

        console.log({ onChunkId: chunk.id });

        if (messageToUpdateIndex > -1) {
          const messageToUpdate = messages[messageToUpdateIndex];

          messages[messageToUpdateIndex] = {
            ...messageToUpdate,
            content: messageToUpdate.content + chunk.token,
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

      socket?.emit("message_send", payload);
    },
    [agentId, model, socket, feed],
  );

  const handleSubmit = useCallback(
    (message: string) => {
      const newMessages: ExtendedMessage[] = [
        ...messages,
        {
          id: nanoid(),
          content: message,
          role: "user",
          userId,
          timestamp: formatISO(Date.now()),
          agentId,
        },
      ];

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
