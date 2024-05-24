import {
  // getActionsHistory,
  actionsFewShot,
  getActionsSystemPrompt,
  getRetrieveAction,
  insertDocsContext,
  temperature,
} from "@/components/chat/prompts";
import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";

import { updateMessages } from "@/app/actions";
import {
  getActiveAgentDocsCount,
  getAgentDocs,
} from "@/app/agents/[id]/dataroom/actions";
import { auth } from "@/auth";
import { systemPrompt as prompt } from "@/components/chat/prompts";
import { clearContext } from "@/lib/clearContext";
import { getChatResponse } from "@/lib/getChatResponse";
import logger from "@/lib/logger";

export const maxDuration = 300;

export type Model = "aleria" | "deepseek";

interface RequestBody {
  messages: Message[];
  agent: Agent;
  isAudioActive: boolean;
  model: Model;
}

type ChatQueryWithActions = ChatQuery & {
  actions: {
    enabled?: boolean;
    messages?: { role: string; content: string }[];
  };
};

export async function POST(req: Request) {
  const userID = (await auth())?.user.id;
  const { messages, agent, isAudioActive, model }: RequestBody =
    await req?.json();
  const { name, id, actionsPrompt } = agent;

  const docs = await getAgentDocs(id);
  const isContextNarrowed = (await getActiveAgentDocsCount(id))[0].count;

  const systemPromptWithAudio = isAudioActive
    ? `Audio mode is toggled in, your response must be VERY SHORT, 2 SENTENCES MAXIMUM, NO LONGER, because your answer will be generated as voice`
    : "";
  const systemPrompt = `Your name is ${name}. ${systemPromptWithAudio}. ${insertDocsContext(docs, !!isContextNarrowed)} ${prompt}`;
  const clearedMessages = clearContext(messages).filter(
    ({ role }) => role !== "system",
  );

  const messagesWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: model === "aleria" ? systemPrompt : "you are deepseek",
    },
    ...clearedMessages,
  ];

  logger.log("completion request messages", { messagesWithSystemPrompt });

  const actionsN = -4;

  const chatBody: ChatQueryWithActions = {
    stream: true,
    model: model,
    max_tokens: 4096,
    messages: messagesWithSystemPrompt,
    actions: {
      enabled: model === "aleria",
      messages: [
        {
          role: "system",
          content: `Example of dialogue with using actions below:\n${JSON.stringify(actionsFewShot, null, 2)}`,
        },
        ...clearedMessages.slice(actionsN),
        {
          role: "system",
          content: getActionsSystemPrompt(
            actionsPrompt,
            getRetrieveAction(docs.filter(({ isActive }) => isActive)),
          ),
        },
      ],
    },
    temperature: temperature,
  };

  // const messagesWithCustomToolsPrompt: ChatMessage[] = [
  //   {
  //     role: "system",
  //     content: generateToolPrompt,
  //   },
  //   {
  //     role: "system",
  //     content: `Here are examples of generated tools: ${JSON.stringify(toolsGenFewshot)}`,
  //   },
  //   ...clearedMessages,
  // ];

  // const chatBodyForCustom: ChatQueryWithActions = {
  //   stream: true,
  //   model: model,
  //   max_tokens: 2048,
  //   messages: messagesWithCustomToolsPrompt,
  //   actions: {
  //     enabled: false,
  //   },
  //   temperature: temperature,
  // };

  logger.log("completion request body", { chatBody });

  const chatResponse = await getChatResponse(chatBody, userID, agent.id, model);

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

      await updateMessages(agent.id, [
        ...messages,
        { role: "assistant", content: completion, id: nanoid() },
      ]);
    },
  });

  return new StreamingTextResponse(textStream);
}
