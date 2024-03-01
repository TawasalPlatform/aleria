import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as Message, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import {
  temperature,
  model,
  // getActionsHistory,
  actionsFewShot,
  getActionsSystemPrompt,
} from "@/components/Chat/prompts";

import { updateAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  defaultInstructions,
} from "@/components/Chat/prompts";
import { getChatResponse } from "@/lib/getChatResponse";
import { clearContext } from "@/lib/clearContext";
import { cookies } from "next/headers";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";

export const maxDuration = 300;

interface RequestBody {
  messages: Message[];
  agent: Agent;
}

type ChatQueryWithActions = ChatQuery & {
  actions: {
    enabled?: boolean;
    messages?: any; // fuck ts
  };
};

export async function POST(req: Request) {
  // consts
  const sb = () => {
    cookies().getAll();
    return createServerActionClient({ cookies });
  };
  const userData = await sb().auth.getUser();
  const user = userData?.data?.user?.id || '';
  const { messages, agent }: RequestBody = await req?.json();
  const { name, id, knowledge } = agent;
  const instructions = agent.instructions || defaultInstructions;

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
            knowledge.map(({ doc_id }) => doc_id),
          ),
        },
      ],
    },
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
