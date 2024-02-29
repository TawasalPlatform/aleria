import { Agent, ChatMessage, ChatQuery, OpenAiChatCompletionResponse } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { temperature, model, cityPrompt, getReflection, getPositionPrompt } from "@/components/prompts";

import {
  systemPrompt as prompt,
} from "@/components/prompts";
import { getChatResponse } from "@/lib/getChatResponse";
import { Block } from "@/components/CityPlan";

// export const runtime = "edge";
export const maxDuration = 300;

type Message = AiMessage & {
  source?: string | null;
};

interface RequestBody {
  messages: Message[];
  agent: Agent;
}

async function getNextBlock({ agent, messages }: RequestBody) {
  const { name, history } = agent;
  const instructions = agent.instructions;

  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;

  const blocks: Block[] = history.map((msg) => {
    return msg.content as Block
  });

  const reflectionMsg = getReflection(blocks);

  const messagesWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    {
      role: "user",
      content: cityPrompt
    },
    {
      role: "user",
      content: reflectionMsg
    }
  ];

  console.log('reflection: ', reflectionMsg);

  const chatBody: ChatQuery = {
    doc_ids: agent.knowledge.map((knowledge) => knowledge.doc_id),
    messages: messagesWithSystemPrompt,

    temperature: temperature,
    actions: true,
    model: model,
    max_tokens: 2048,
  };

  const chatResponse = await getChatResponse(chatBody);
  const json = JSON.parse(
    await chatResponse.json(),
  ) as OpenAiChatCompletionResponse;

  return json?.choices[0]?.message?.content;
}

export async function POST(req: Request) {
  const { agent, messages }: RequestBody = await req?.json();
  const response = await getNextBlock({ agent, messages });
  console.log('suggesting new block: ', response);
  const { history } = agent;
  const blocks: Block[] = history.map((msg) => {
    return JSON.parse(msg.content) as Block
  });

  const positionPrompt = getPositionPrompt(response, blocks);

  const requestWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: cityPrompt,
    },
    {
      role: "user",
      content: positionPrompt,
    },
  ];

  console.log('request with position checked: ', requestWithSystemPrompt);

  const chatBody: ChatQuery = {
    messages: requestWithSystemPrompt,
    temperature: temperature,
    stream: true,
    model: model,
    max_tokens: 2048,
    actions: false,
    best_of: 30,
  };

  const chatResponse = await getChatResponse(chatBody);

  const textStream = OpenAILikeStream(chatResponse, {
    onFinal: async (completion) => {
      console.log('response to last request: ', completion);
    },
  });

  return new StreamingTextResponse(textStream);
}
