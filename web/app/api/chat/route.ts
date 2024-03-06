import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as Message, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import {
  temperature,
  model,
  // getActionsHistory,
  actionsFewShot,
  getActionsSystemPrompt,
  toolsGenFewshot, generateToolPrompt
} from "@/components/Chat/prompts";

import { updateAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  defaultInstructions,
} from "@/components/Chat/prompts";
import { getChatResponse } from "@/lib/getChatResponse";
import { clearContext } from "@/lib/clearContext";
import { createClient } from "@/supabase/server";

export const maxDuration = 300;

interface RequestBody {
  messages: Message[];
  agent: Agent;
  prompt_generation?: boolean
}

type ChatQueryWithActions = ChatQuery & {
  actions: {
    enabled?: boolean;
    messages?: any; // fuck ts
  };
};

export async function POST(req: Request) {
  // consts
  const supabase = createClient();

  const userData = await supabase.auth.getUser();
  const user = userData?.data?.user?.id || "";
  const { messages, agent, prompt_generation }: RequestBody = await req?.json();
  const { name, id, knowledge, actions_prompt } = agent;
  const instructions = agent.instructions || defaultInstructions;
  console.log('prompt: ', prompt_generation)
  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;
  const clearedMessages = clearContext(messages).filter(
    ({ role }) => role !== "system",
  );

  const messagesWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...clearedMessages,
  ];

  console.log("messages:", messagesWithSystemPrompt);

  const actionsN = -4;

  const chatBody: ChatQueryWithActions = {
    stream: true,
    model: model,
    max_tokens: 2048,
    user_id: user,
    messages: messagesWithSystemPrompt,
    actions: {
      enabled: true,
      messages: [
        {
          role: "system",
          content: `Example of dialogue with using actions below:\n${JSON.stringify(actionsFewShot, null, 2)}`,
        },
        ...clearedMessages.slice(actionsN),
        {
          role: "system",
          content: getActionsSystemPrompt(
            actions_prompt,
            knowledge.map(({ doc_id }) => doc_id),
          ),
        },
      ],
    },
    temperature: temperature,
  };

  const messagesWithCustomToolsPrompt: ChatMessage[] = [
    {
      role: "system",
      content: generateToolPrompt,
    },
    {
      role: "system",
      content: `Here are examples of generated tools: ${JSON.stringify(toolsGenFewshot)}`
    },
    ...clearedMessages,
  ];

  const chatBodyForCustom: ChatQueryWithActions = {
    stream: true,
    model: model,
    max_tokens: 2048,
    user_id: user,
    messages: messagesWithCustomToolsPrompt,
    actions: {
      enabled: false
    },
    temperature: temperature
  }

  console.log(JSON.stringify({ chatBody }, null, 2));

  const chatResponse = await getChatResponse(prompt_generation ? chatBodyForCustom : chatBody);

  const textStream = OpenAILikeStream(chatResponse, {
    onFinal: async (completion) => {
      console.log(
        JSON.stringify(
          {
            agent,
            chatBody,
            completion,
          },
          null,
          2,
        ),
      );

      await updateAgent(id, {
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
