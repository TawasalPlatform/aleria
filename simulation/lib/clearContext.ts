import { ChatMessage } from "@/types/common";

export function clearContext(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((message) => ({
    ...message,
    content: message?.content.replace(/\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g, '') || '',
  }));
}
