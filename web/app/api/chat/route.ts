import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { getLatestMessages } from "@/lib/utils";
import { temperature, model } from "@/components/Chat/prompts";

import { setAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  defaultInstructions,
} from "@/components/Chat/prompts";
import { getChatResponse } from "@/lib/get-chat-response";

// export const runtime = "edge";
export const maxDuration = 300;

type Message = AiMessage & {
  source?: string | null;
};

interface RequestBody {
  messages: Message[];
  agent: Agent;
}

export async function POST(req: Request) {
  // consts
  const { messages, agent }: RequestBody = await req?.json();
  const { name, id } = agent;
  const instructions = agent.instructions || defaultInstructions;
  const lastUserMessagesForContext = getLatestMessages(messages, 5, " ;");
  const latestMessage = getLatestMessages(messages, 1, "");

  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;

  const messagesWithContext: ChatMessage[] =
    messages.length === 1
      ? [
          {
            role: "user",
            content: `${systemPrompt}\nI said: ${messages[0].content}`,
          },
        ]
      : [
          {
            role: "user",
            content: `I said: ${latestMessage}`,
          },
        ];

  const chatBody: ChatQuery = {
    stream: true,
    model: model,
    messages: messagesWithContext,
    temperature: temperature,
  };

  console.log(JSON.stringify({ chatBody }, null, 2));

  const chatResponse = await getChatResponse(chatBody);

  const textStream = OpenAILikeStream(chatResponse, {
    onFinal: async (completion) => {
      console.log(
        JSON.stringify(
          {
            agent,
            lastUserMessagesForContext,
            messagesWithContext,
            completion,
          },
          null,
          2
        )
      );

      await setAgent(id, {
        ...agent,
        history: [
          ...messages,
          { role: "assistant", content: completion, id: nanoid() },
        ],
      });
    },
  });

  return new StreamingTextResponse(textStream);
}
