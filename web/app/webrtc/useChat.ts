import { useCallback, useEffect, useRef, useState } from "react";
import useWebRTC from "./useWebRTC";
import { bool } from "sharp";
import { uniqueId } from "lodash";

interface Message {
  id: string;
  content: string;
  role: "assistant" | "user";
  status: "typing" | "stopped";
}

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const rtc = useWebRTC(
    "llm",
    (chunk) => {
      setMessages((oldMessages) => {
        const messages = [...oldMessages];
        console.log("chunk", chunk.token);

        const updatingMessageIndex = messages.findIndex(
          (message) => message.id === chunk.message_id,
        );
        if (updatingMessageIndex === -1) {
          return [
            ...messages,
            {
              id: chunk.message_id,
              content: chunk.token,
              role: chunk.role,
              status: chunk.status,
            },
          ];
        } else {
          const oldMessage = messages[updatingMessageIndex];
          messages[updatingMessageIndex] = {
            ...oldMessage,
            content: oldMessage.content + chunk.token,
            status: chunk.status,
          };
          return messages;
        }
        return messages;
      });
    },
    () => {},
  );
  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    try {
      rtc.start();
    } catch (error) {
      console.error(error);
    }
  }, []);

  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };
  const handleSubmit = useCallback(
    (e?: React.FormEvent<HTMLFormElement>) => {
      e?.preventDefault();
      const newMessage = input.trim();
      if (!newMessage) return;

      rtc.sendMessage(input);
      setMessages((oldMessages) => [
        ...oldMessages,
        {
          id: uniqueId(),
          content: input,
          role: "user",
          status: "stopped",
        },
      ]);
      setInput("");
    },
    [input],
  );
  const reload = async () => {};

  const mounted = useRef<boolean>(false);

  return {
    logs: rtc.logs,
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    setMessages,
    reload,
  };
};
