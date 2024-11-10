import { meeting_summary as MeetingSummary } from "@/components/fluid/meeting_summary";
import { summary as Summary } from "@/components/fluid/summary";
import { Text } from "@/components/ui/text";
import { authHeaders } from "@/hooks/session";
import { FlashList } from "@shopify/flash-list";
import groupBy from "lodash/groupBy";
import { ChevronRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { rules } from "./markdown";

type Message = {
  timestamp: string;
  content: string;
  role: string;
};

export function groupMessages(messages: Message[]) {
  function createTitle(message: Message): string {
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
  const [messages, setMessages] = useState<Message[]>();

  useEffect(() => {
    fetch(`https://ws.aleria.cloud/api/messages`, {
      method: "GET",
      headers: authHeaders(),
    })
      .then((r) => r.json())
      .then((r) => setMessages(r.messages))
      .catch(console.error);
  }, []);

  return { messages };
};

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

const MessageCell = ({ message }: { message: Message }) => {
  // use chat/fluid.tsx later
  if (message.role === "summary") {
    return <Summary content={JSON.parse(message.content)} />;
  }

  if (message.role === "meeting_summary") {
    return <MeetingSummary content={JSON.parse(message.content)} />;
  }

  if (message.role === "reflection") {
    return (
      <View className="bg-muted/20 mx-2 mb-2 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]">
        <Markdown rules={rules}>
          {getContentWithoutFunctionCall(message.content)}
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

  if (message.role === "assistant") {
    return (
      <View>
        <View className="bg-muted/50 mx-2 mb-2 flex flex-col overflow-x-auto rounded-3xl px-3 py-2">
          <Markdown rules={rules}>
            {getContentWithoutFunctionCall(message.content)}
          </Markdown>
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
  messages: Message[];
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

  return (
    <>
      <FlashList
        estimatedItemSize={25}
        renderItem={({ item: [date, messages] }) => (
          <MessageGroup date={date} messages={messages} />
        )}
        data={Object.entries(groupedMessages)}
      />
      <View className="mx-2 my-2 flex w-full flex-row items-center gap-2 bg-none">
        <Input
          placeholder="what do you want to share with me?"
          className="focus:border-primary rounded-full bg-transparent"
        />
        <Button className="rounded-full">
          <ChevronRight stroke="#000" />
        </Button>
      </View>
    </>
  );
};
