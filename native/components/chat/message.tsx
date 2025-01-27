import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { Fluid } from "./fluid";
import { rules } from "./markdown";

export function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

const chatRoles = ["user", "assistant", "reflection"];

export function Message({
  message,
  messages,
  isCollab,
  user,
}: {
  message: ExtendedMessage;
  messages: ExtendedMessage[];
  isCollab?: boolean;
  user?: { email: string } | null;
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
      <View className={cn(isCollab ? "mr-auto" : "ml-auto")}>
        {isCollab && (
          <Text className="mb-1 rounded-full pl-1 text-xs text-blue-500">
            {user?.email.split("@")[0]}
          </Text>
        )}
        <View
          className={cn(
            "bg-primary flex max-w-[90vw] flex-col place-self-end overflow-x-auto whitespace-pre-wrap rounded-3xl px-3 py-2",
            isCollab && "bg-blue-400 text-blue-900",
          )}
        >
          <Text className="text-primary-foreground text-xl leading-8">
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  if (__DEV__) {
    return (
      <Text className="px-2">
        {message.role} {message.content}
      </Text>
    );
  }

  return null;
}
