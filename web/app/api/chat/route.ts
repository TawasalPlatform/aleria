import qs from "qs";
import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { fetchUrl } from "@/lib/utils";
import { getLatestMessages } from "@/lib/utils";
import { temperature, model } from "@/components/Chat/prompts";

import { setAgent } from "@/app/actions";
import { queryWithSystemPrompt } from "@/lib/query";
import {
  systemPrompt as prompt,
  systemPromptQuerier,
  examplesForWebQueryFormatter,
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
  //consts
  const { messages, agent }: RequestBody = await req?.json();
  const { name, id } = agent;
  const instructions = agent.instructions || defaultInstructions;
  const lastUserMessagesForContext = getLatestMessages(messages, 5, " ;");
  const latestMessage = getLatestMessages(messages, 1, "");
  const systemPromptForQuery = `${systemPromptQuerier}. My prev messages for context: ${lastUserMessagesForContext}. Use it only if relevant for my current question, which is: ${latestMessage}`;

  // format messages as query
  const query = (
    await queryWithSystemPrompt(
      systemPromptForQuery,
      examplesForWebQueryFormatter
    )
  ).split("\n")[0];

  console.log({ lastUserMessagesForContext, query });

  // get context from db or web or not needed
  const contextQueryParams = {
    query: query,
    // limit: queryParamLimit,
    doc_ids: agent.knowledge.map((data) => data.doc_id).join(","),
  };

  const contextUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/v1/context` +
    qs.stringify(contextQueryParams, { addQueryPrefix: true });

  console.log({ contextUrl });

  const contextResponse = await fetchUrl(contextUrl);

  const { context, source } = (await contextResponse?.json()) as {
    context: string | null;
    source: string | null;
  };

  console.log({ context, source });

  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;
  const promptContext = context
    ? `Use this info as context to our messages: ${context}.`
    : "";

  console.log({ messages });

  const messagesWithContext: ChatMessage[] =
    messages.length === 1
      ? [
          {
            role: "user",
            content: `${systemPrompt}\n${promptContext}\n I said: ${messages[0].content}`,
          },
        ]
      : [
          ...messages.slice(0, messages.length - 1),
          {
            role: "user",
            content: `${promptContext}\n I said: ${latestMessage}`,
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
            query,
            contextQueryParams,
            contextUrl,
            context,
            source,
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
          { role: "assistant", content: completion, id: nanoid(), source },
        ],
      });
    },
  });

  return new StreamingTextResponse(textStream);
}
