import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { temperature, model, pdfFewShot } from "@/components/prompts";

import { setAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  defaultInstructions,
} from "@/components/prompts";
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

  const messagesWithSystemPromptAndFewShot: ChatMessage[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...pdfFewShot,
    ...clearContext(messages),
  ];

  console.log("messages:", messagesWithSystemPromptAndFewShot);

  const chatBody: ChatQuery & { doc_ids: string[] } = {
    stream: true,
    model: model,
    max_tokens: 2048,
    doc_ids: agent.knowledge.map((knowledge) => knowledge.doc_id),
    messages: messagesWithSystemPromptAndFewShot,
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
            messagesWithSystemPromptAndFewShot,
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
