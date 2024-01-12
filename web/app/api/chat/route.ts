import qs from "qs";
import { Agent, ChatMode } from "@/types/common";
import { Message as AiMessage, StreamingTextResponse, nanoid } from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";

import { setAgent } from "@/app/actions";
import { queryWithSystemPrompt } from "@/lib/query";
import {
  systemPrompt as prompt,
  systemPromptQuerier,
  examplesForWebQueryFormatter,
} from "@/components/Chat/prompts";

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
  const { messages, agent }: RequestBody = await req.json();
  const { name, id } = agent;
  const instructions = agent.instructions || "You are an AI assistant";

  const lastUserMessagesForContext = messages
    .filter((message) => message.role === "user")
    .slice(-5)
    .map((message) => message.content)
    .join("; ");

  const latestMessage = messages
    .filter((message) => message.role === "user")
    .slice(-1)
    .map((message) => message.content)
    .join("");

  // format messages as query
  const query = (
    await queryWithSystemPrompt(
      `${systemPromptQuerier}. My prev messages for context: ${lastUserMessagesForContext}. Use it only if relevant for my current question, which is: ${latestMessage}`,
      examplesForWebQueryFormatter
    )
  ).split("\n")[0];

  console.log({ lastUserMessagesForContext, query });

  // get context from db or web or not needed
  const contextQueryParams = {
    query: query,
    // limit: 5,
    doc_ids: agent.knowledge.map((data) => data.doc_id).join(","),
  };

  const contextUrl =
    `${process.env.NEXT_PUBLIC_API_URL}/v1/context` +
    qs.stringify(contextQueryParams, { addQueryPrefix: true });

  console.log({ contextUrl });

  const contextResponse = await fetch(contextUrl);
  const { context, source } = (await contextResponse.json()) as {
    context: string | null;
    source: string | null;
  };

  console.log({ context, source });

  const systemPrompt = `Your name is ${name}. Strictly act this: ${instructions}. ${prompt}`;
  const promptContext = context
    ? `Use this info as context to our messages: ${context}.`
    : "";

  const msgs =
    messages.length === 1
      ? [
          {
            role: "user",
            content: `${systemPrompt}\n${promptContext}\n I said: ${messages[0].content}`,
          },
        ]
      : [
          {
            role: "user",
            content: `${promptContext}\n I said: ${latestMessage}`,
          },
        ];

  const chatBody = {
    stream: true,
    model: "mistralai/Mixtral-8x7B-Instruct-v0.1",
    messages: msgs,
    temperature: 0.1,
  };

  console.log(JSON.stringify({ chatBody }, null, 2));

  const chatResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(chatBody),
    }
  );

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
            msgs,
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
