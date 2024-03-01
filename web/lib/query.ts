import { ChatCompletion } from "openai/resources";
import { ChatMessage, ChatQuery } from "@/types/common";
import { model, temperature } from "@/components/Chat/prompts";
import { getChatResponse } from "@/lib/getChatResponse";

export async function queryWithSystemPrompt(
  systemPrompt: string,
  messages: ChatMessage[]
) {
  const queryBody: ChatQuery = {
    model: model,
    user_id: 'common',
    temperature: temperature,
    max_tokens: 512,
    messages: [...messages, { role: "user", content: systemPrompt }],
  };

  console.log({ queryBody });

  const queryResponse = await getChatResponse(queryBody);
  const queryData = (await queryResponse?.json()) as ChatCompletion;
  console.log(JSON.stringify({ queryData }));
  const result = queryData?.choices[0]?.message?.content;

  console.log({ result });

  return result ?? "";
}
