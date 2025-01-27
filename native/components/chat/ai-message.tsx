import { useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { rules } from "./markdown";

export function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export const sentenceRegex = /[^.!?]*[.!?]/g;

export function AiMessage({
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

  return (
    <View className="bg-muted/50 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3">
      <Markdown rules={rules}>{content}</Markdown>
    </View>
  );
}
