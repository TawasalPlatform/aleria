import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { temperature, model } from "@/components/Chat/prompts";

import { setAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  defaultInstructions,
} from "@/components/Chat/prompts";
import { getChatResponse } from "@/lib/getChatResponse";
import { clearContext } from "@/lib/clearContext";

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

  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;

  const messagesWithSystemPrompt: ChatMessage[] =
    messages.length === 1
      ? [
          {
            role: "system",
            content: systemPrompt,
          },
          ...messages,
        ]
      : clearContext(messages);

  console.log("messages:", messagesWithSystemPrompt);

  const chatBody: ChatQuery & { doc_ids: string[] } = {
    stream: true,
    model: model,
    max_tokens: 512,
    doc_ids: agent.knowledge.map((knowledge) => knowledge.doc_id),
    messages: messagesWithSystemPrompt,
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
            messagesWithSystemPrompt,
            completion,
          },
          null,
          2,
        ),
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
