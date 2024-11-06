import { useUserEvents } from "@/app/(main)/feed/use-user";
import { useChatEvents } from "@/components/chat/use-chat-events";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useCallback, useEffect, useState } from "react";

export { type MessageChunk } from "@aleria/db";

export const useChat = ({
  initialMessages,
  chatId,
  feed,
}: {
  initialMessages: ExtendedMessage[];
  chatId?: string;
  feed?: boolean;
}) => {
  const { socket } = useSocket();
  const [messages, setMessages] = useState(initialMessages);
  const [isStreaming, setStreaming] = useState<boolean>(false);

  useChatEvents();
  useUserEvents(chatId ? false : true);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  const stop = useCallback(() => {
    socket?.emit("stop_stream", { chatId });
    setStreaming(false);
  }, [chatId, socket]);

  useSocketOn(
    "message_new",
    (message) => {
      if (message.chatId === chatId || (feed && message.chatId === null)) {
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

  return {
    messages,
    setMessages,
    stop,
    isStreaming,
    setStreaming,
  };
};
