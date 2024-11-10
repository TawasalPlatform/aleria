import { ChatInput } from "@/components/chat/input";
import { meeting_summary as MeetingSummary } from "@/components/fluid/meeting_summary";
import { summary as Summary } from "@/components/fluid/summary";
import { Text } from "@/components/ui/text";
import { authHeaders } from "@/hooks/session";
import { useSocket, useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { FlashList } from "@shopify/flash-list";
import groupBy from "lodash/groupBy";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { rules } from "./markdown";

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

      return messageDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        weekday: "long",
      });
    } else {
      return "today";
    }
  }

  return groupBy(messages, (message) => {
    return createTitle(message);
  });
}

const useChat = () => {
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);

  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/messages`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((r) => r.json())
      .then((r) => setMessages(r.messages))
      .catch(console.error);
  }, []);

  useSocketOn(
    "message_new",
    (message: ExtendedMessage) => {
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
    },
    [messages],
  );

  return { messages };
};

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

const MessageCell = ({ message }: { message: ExtendedMessage }) => {
  // use chat/fluid.tsx later
  if (message.role === "summary") {
    return <Summary content={JSON.parse(message.content || "")} />;
  }

  if (message.role === "meeting_summary") {
    return <MeetingSummary content={JSON.parse(message.content || "")} />;
  }

  if (message.role === "reflection") {
    return (
      <View className="bg-muted/20 mx-2 mb-2 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]">
        <Markdown rules={rules}>
          {getContentWithoutFunctionCall(message.content || "")}
        </Markdown>
      </View>
    );
  }

  if (message.role === "user") {
    return (
      <View className="ml-auto">
        <View className="bg-primary mx-2 mb-2 flex max-w-[90vw] flex-col place-self-end overflow-x-auto whitespace-pre-wrap rounded-3xl px-3 py-2">
          <Text className="text-primary-foreground leading-6">
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  // should be ai-message like in web

  const [content, setContent] = useState(
    getContentWithoutFunctionCall(message.content || ""),
  );

  useSocketOn("message_stream-chunk", (chunk) => {
    if (chunk.id === message.id) {
      const cleanedContent = getContentWithoutFunctionCall(chunk.acc);
      setContent(cleanedContent);
    }
  });

  if (message.role === "assistant") {
    return (
      <View>
        <View className="bg-muted/50 mx-2 mb-2 flex flex-col overflow-x-auto rounded-3xl px-3 py-2">
          <Markdown rules={rules}>{content}</Markdown>
        </View>
      </View>
    );
  }

  return (
    <Text className="px-2">
      {message.role} {message.content}
    </Text>
  );
};

const MessageGroup = ({
  date,
  messages,
}: {
  date: string;
  messages: ExtendedMessage[];
}) => (
  <View>
    <Text className="text-muted-foreground/50 bg-muted/30 mt-4 flex max-w-[655px] items-center self-center rounded-lg px-4 py-1 text-sm">
      {date}
    </Text>
    {messages.map((message, i) => (
      <MessageCell key={message.timestamp + i} message={message} />
    ))}
  </View>
);

export const Chat = () => {
  const { messages } = useChat();
  const groupedMessages = groupMessages(messages || []);
  const { isConnected } = useSocket();

  return (
    <>
      <FlashList
        estimatedItemSize={25}
        renderItem={({ item: [date, messages] }) => (
          <MessageGroup date={date} messages={messages} />
        )}
        data={Object.entries(groupedMessages)}
      />
      <ChatInput />
    </>
  );
};
