import { AiMessage } from "@/components/chat/ai-message";
import { ChatInput } from "@/components/chat/input";
import { Message } from "@/components/chat/message";
import { Text } from "@/components/ui/text";
import { Zap } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { useSocket, useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native";

const chatRoles = ["user", "assistant", "reflection"];

const DateBadge = ({ date }: { date: string }) => (
  <Text className="text-foreground text-3xl font-extrabold uppercase">
    {date === "today" && (
      <>
        <Zap className="fill-primary stroke-0" />
        &nbsp;
      </>
    )}
    {date}
  </Text>
);

export function groupMessages(messages: ExtendedMessage[]) {
  function createTitle(message: ExtendedMessage): string {
    if ("timestamp" in message) {
      const cleanTimestamp = message.timestamp.split("+")[0].replace(" ", "T");
      const messageDate = new Date(cleanTimestamp);
      const today = new Date();

      const isToday =
        messageDate.getFullYear() === today.getFullYear() &&
        messageDate.getMonth() === today.getMonth() &&
        messageDate.getDate() === today.getDate();

      if (isToday) {
        return "today";
      }

      return messageDate.toLocaleDateString("en-GB", {
        month: "2-digit",
        day: "2-digit",
        weekday: "long",
      });
    } else {
      return "today";
    }
  }

  return messages
    ?.reduce(
      (acc, message, index) => {
        const title = createTitle(message);
        const previousTitle =
          index > 0 ? createTitle(messages[index - 1]) : null;

        // Add the title only if it's different from the previous message's title
        if (title !== previousTitle) {
          acc.push(title);
        }

        acc.push(message);
        return acc;
      },
      [] as (ExtendedMessage | string)[],
    )
    .toReversed();
}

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

export const Chat = ({
  chatId,
  initialMessages,
  feed,
  chatKind,
}: {
  chatId?: string;
  initialMessages: ExtendedMessage[];
  feed?: boolean;
  chatKind?: string | null;
}) => {
  const session = getSession();

  const scrollViewRef = useRef<ScrollView>(null);
  const { messages } = useChat({ chatId, initialMessages, feed });
  const [atBottom, setAtBottom] = useState(true);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isAtBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;
    setAtBottom(isAtBottom);
  };

  return (
    <>
      <ScrollView
        className="px-2"
        ref={scrollViewRef}
        onScroll={handleScroll}
        onContentSizeChange={() => {
          if (atBottom) {
            if (scrollViewRef.current) {
              scrollViewRef.current.scrollToEnd({ animated: false });
            }
          }
        }}
      >
        <View className="flex-1 gap-2">
          {groupMessages(messages)
            .reverse()
            .map((item, i) => {
              if (typeof item === "string") {
                return <DateBadge key={i} date={item} />;
              }

              if (item.role === "assistant") {
                return <AiMessage key={i} messages={messages} message={item} />;
              } else {
                const isCollab =
                  !!item.user?.email && session?.user.email !== item.user.email;

                return (
                  <Message
                    key={i}
                    messages={messages}
                    message={item}
                    isCollab={isCollab}
                    user={item?.user}
                  />
                );
              }
            })}
        </View>
      </ScrollView>
      <ChatInput
        scrollViewRef={scrollViewRef}
        chatId={chatId}
        chatKind={chatKind}
      />
    </>
  );
};
