import { OpenAiChatCompletionStreamingResponse } from "@/types/common";
import {
  AIStream,
  type AIStreamCallbacksAndOptions,
  type AIStreamParser,
} from "ai";

function parseOpenAILikeStream(): AIStreamParser {
  return (data) => {
    const json = JSON.parse(data) as OpenAiChatCompletionStreamingResponse;

    return json?.choices[0]?.delta?.content;
  };
}

export function OpenAILikeStream(
  res: Response,
  callbacks?: AIStreamCallbacksAndOptions,
): ReadableStream {
  return AIStream(res, parseOpenAILikeStream(), callbacks);
}
