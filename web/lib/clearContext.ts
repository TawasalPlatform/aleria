import { ChatMessage } from "@/types/common";

export function clearContext(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((message) => {
    if (message.role === "assistant") {
      return {
        ...message,
        content: message?.content.replace(
          /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g,
          "",
        ),
      };
    }

    return message;
  });
}
