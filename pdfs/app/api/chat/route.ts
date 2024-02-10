import { Agent, ChatMessage, ChatQuery } from "@/types/common";
import {
  Message as AiMessage,
  StreamingTextResponse,
  nanoid,
  streamToResponse,
} from "ai";
import { OpenAILikeStream } from "./OpenAiCompatibleStream";
import { temperature, model, pdfFewShot } from "@/components/prompts";

import { setAgent } from "@/app/actions";
import {
  systemPrompt as prompt,
  systemPromptForPdf as pdfPrompt,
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

async function getRawResult(req: Request) {
  const { messages, agent }: RequestBody = await req?.json();

  const messagesWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: prompt,
    },
    ...clearContext(messages),
  ];

  const chatBody: ChatQuery & { doc_ids: string[] } = {
    doc_ids: agent.knowledge.map((knowledge) => knowledge.doc_id),
    messages: messagesWithSystemPrompt,

    temperature: temperature,
    // stream: true,
    model: model,
    max_tokens: 2048,
  };

  console.log({ messagesWithSystemPrompt, chatBody });
  const chatResponse = await getChatResponse(chatBody);
  const json = await chatResponse.json();

  console.log({ json });

  // return new Promise(async function (resolve) {
  //   OpenAILikeStream(chatResponse, {
  //     onToken: async (token) => {
  //       console.log("Token received", token);
  //     },
  //     onFinal: (response) => {
  //       console.log(response);
  //       resolve(response);
  //     },
  //   });
  // });
}

export async function POST(req: Request) {
  const response = await getRawResult(req);
  const { agent, messages }: RequestBody = await req?.json();

  console.log({ response });

  const requestWithSystemPrompt: ChatMessage[] = [
    {
      role: "system",
      content: pdfPrompt,
    },
    ...pdfFewShot,
    {
      role: "user",
      content: `format this as slide in our format: ${response}`,
    },
  ];

  const chatBody: ChatQuery = {
    messages: requestWithSystemPrompt,

    temperature: temperature,
    stream: true,
    model: model,
    max_tokens: 2048,
  };

  console.log({ requestWithSystemPrompt, chatBody });

  const chatResponse = await getChatResponse(chatBody);

  const textStream = OpenAILikeStream(chatResponse, {
    onFinal: async (completion) => {
      console.log({
        agent,
        requestWithSystemPrompt,
        completion,
      });

      await setAgent(agent.id, {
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
