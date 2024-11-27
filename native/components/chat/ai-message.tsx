import { useSettings } from "@/lib/settings-provider";
import { splitTextIntoChunks } from "@/lib/utils";
import { useSocketOn } from "@/socket/client";
import { ExtendedMessage } from "@aleria/db";
import { useState } from "react";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { useSay, useTextToSpeech } from "../voice/tts";
import { rules } from "./markdown";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

const sentenceRegex = /[^.!?]*[.!?]/g;

export function AiMessage({
  message,
  messages,
}: {
  message: ExtendedMessage;
  messages: ExtendedMessage[];
}) {
  const send = useSay(message.id);
  const { settings } = useSettings();
  const [content, setContent] = useState(
    getContentWithoutFunctionCall(message.content || ""),
  );
  const { lastMessageId } = useTextToSpeech();
  let accumulator = "";

  function processChunk(
    chunk: string,
    sendSentenceToProcessing: (sentence: string) => void,
  ) {
    accumulator += chunk;
    const sentences = accumulator.match(sentenceRegex);
    if (sentences) {
      for (const sentence of sentences) {
        if (sentence.length <= 8) {
          // const paddedSentence = ` \n\n\n\n\n${sentence}\n\n\n\n\n`;
          // sendSentenceToProcessing(paddedSentence);
        } else if (sentence.length >= 135) {
          const splittedSentence = splitTextIntoChunks(sentence);
          for (const chunk of splittedSentence) {
            sendSentenceToProcessing(getContentWithoutFunctionCall(chunk));
          }
        } else {
          sendSentenceToProcessing(getContentWithoutFunctionCall(sentence));
        }
        accumulator = accumulator.replace(sentence, "");
      }
    }
  }

  useSocketOn(
    "message_stream-chunk",
    (chunk) => {
      if (chunk.id === message.id) {
        const cleanedContent = getContentWithoutFunctionCall(chunk.acc);
        if (
          (settings?.voiceActivated && lastMessageId.current === null) ||
          lastMessageId.current === chunk.id
        ) {
          processChunk(chunk.token, send);
        }
        setContent(cleanedContent);
      }
    },
    [messages],
  );

  useSocketOn(
    "message_stream-finish",
    () => {
      accumulator = "";
    },
    [messages],
  );

  return (
    <View className="bg-muted/50 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2">
      <Markdown rules={rules}>{content}</Markdown>
    </View>
  );
}
