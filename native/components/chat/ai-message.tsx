import { useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import Clipboard from "@react-native-clipboard/clipboard";
import { useState } from "react";
import { View } from "react-native";
import ContextMenu from "react-native-context-menu-view";
import Markdown from "react-native-markdown-display";
import { rules } from "./markdown";
import { removeMessage } from "./message";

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
    <ContextMenu
      actions={[
        { title: "copy text", systemIcon: "doc.on.doc" },
        { title: "delete", systemIcon: "delete.left", destructive: true },
      ]}
      onPress={(e) => {
        switch (e.nativeEvent.index) {
          case 0:
            Clipboard.setString(content);
            break;
          case 1:
            removeMessage(message.id);
            break;
        }
      }}
    >
      <View className="bg-muted/30 flex max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3">
        <Markdown rules={rules}>{content}</Markdown>
      </View>
    </ContextMenu>
  );
}
