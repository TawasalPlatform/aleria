import { useUserEvents } from "@/app/(main)/feed/use-user";
import { useChatEvents } from "@/components/chat/use-chat-events";
import { useSocketOn } from "@/lib/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useEffect, useState } from "react";

export { type MessageChunk } from "@aleria/db";

export const useChat = ({
  initialMessages,
  chatId,
}: {
  initialMessages: ExtendedMessage[];
  chatId?: string;
}) => {
  const [messages, setMessages] = useState(initialMessages);

  useChatEvents();
  useUserEvents(chatId ? false : true);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useSocketOn(
    "message_new",
    (message) => {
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
    },
    [messages],
  );

  return {
    messages,
    setMessages,
  };
};
