import { Model } from "@/components/chat";
import { revalidateAgent } from "@/lib/chat/actions";
import { useSocket } from "@/lib/chat/socket";
import { Message } from "@/types/common";
import { MessageType } from "@aleria/db";
import { nanoid } from "nanoid";
import { useCallback, useEffect, useState } from "react";

export type MessageChunk = {
  id: string;
  agentId: string;
  token: string;
  role: string;
};

type ChatOptions = {
  agentId: string;
  userId: string;
  isVoiceActivated: boolean;
  isActionsEnabled: boolean;
  model: Model;

  initialMessages: Message[];

  onStart?: () => void;
  onToken?: (token: string) => void;
  onFinish: (message: Message) => void;
};

export const useChat = ({
  agentId,
  userId,
  // isVoiceActivated,
  // isActionsEnabled,
  model = "aleria",

  initialMessages,

  onStart,
  onFinish,
  onToken,
}: ChatOptions) => {
  const [messages, setMessages] = useState(initialMessages);

  const socket = useSocket();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  socket.on("message:new", () => revalidateAgent(agentId));

  socket.on("message:stream-started", (chunk: MessageChunk) => {
    console.debug("stream-started", { chunk });

    if (chunk.agentId === agentId) {
      revalidateAgent(agentId);
      onStart?.();
    }
  });

  socket.on("message:stream-chunk", (chunk: MessageChunk) => {
    console.debug("stream-chunk", { chunk });

    if (chunk.agentId === agentId) {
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
            content: messageToUpdate.content + chunk.token,
            role: chunk.role,
          };

          return messages;
        }

        console.log({ messages, token: chunk.token });

        return oldMessages;
      });
    }
  });

  socket.on("message:stream-finish", (payload: MessageType) => {
    if (payload.agentId === agentId) {
      onFinish(payload);
      setLoading(false);
      revalidateAgent(agentId);
    }
  });

  const [input, setInput] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setInput(e.target.value);
  };

  const send = useCallback(
    async (message: Message | Message[]) => {
      setLoading(true);

      const payload = {
        agentId,
        model,
        message,
        role: "user",
        withActions: model === "aleria",
      };

      socket.send?.("message:send", payload);
    },
    [agentId, model, socket],
  );

  const handleSubmit = useCallback(
    (
      e?:
        | React.FormEvent<HTMLFormElement>
        | React.KeyboardEvent<HTMLTextAreaElement>,
    ) => {
      e?.preventDefault();
      const message = input.trim();
      if (!message) return;

      const newMessages = [
        ...messages,
        {
          id: nanoid(),
          content: input,
          role: "user",
          status: "stopped",
          userId,
        },
      ];

      setMessages(newMessages);
      send(message as unknown as Message);
      setInput("");
    },
    [input, messages, send, userId],
  );

  return {
    isConnected: socket.isConnected,
    messages,
    input,
    handleInputChange, // @deprecated in favor of setInput
    handleSubmit,
    isLoading,
    setMessages,
    setInput,
  };
};
