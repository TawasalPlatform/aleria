import { Text } from "@/components/ui/text";
import { useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { Fluid } from "./fluid";
import { rules } from "./markdown";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

const chatRoles = ["user", "assistant", "reflection"];

export function Message({
  message,
  messages,
}: {
  message: ExtendedMessage;
  messages: ExtendedMessage[];
}) {
  const [content, setContent] = useState(
    getContentWithoutFunctionCall(message.content || ""),
  );

  useSocketOn(
    "message_stream-chunk",
    (chunk) => {
      if (chunk.id === message.id) {
        const cleanedContent = getContentWithoutFunctionCall(chunk.acc);
        setContent(cleanedContent);
      }
    },
    [messages],
  );

  if (!chatRoles.includes(message.role) && message.content) {
    return (
      <Fluid
        name={message.role}
        noContainer={false}
        feed={true}
        chatKind={null}
        {...message}
        content={message.content}
      />
    );
  }

  if (message.role === "reflection") {
    return (
      <View className="bg-muted/20 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[90vw]">
        <Markdown rules={rules}>
          {getContentWithoutFunctionCall(message.content || "")}
        </Markdown>
      </View>
    );
  }

  if (message.role === "user") {
    return (
      <View className="ml-auto">
        <View className="bg-primary flex max-w-[90vw] flex-col place-self-end overflow-x-auto whitespace-pre-wrap rounded-3xl px-3 py-2">
          <Text className="text-primary-foreground text-lg leading-6">
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  // should be ai-message like in web

  if (message.role === "assistant") {
    return (
      <View className="bg-muted/50 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2">
        <Markdown rules={rules}>{content}</Markdown>
      </View>
    );
  }

  return (
    <Text className="px-2">
      {message.role} {message.content}
    </Text>
  );
}
