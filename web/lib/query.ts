import { ChatCompletion } from "openai/resources";

export async function queryWithSystemPrompt(
  systemPrompt: string,
  messages: any = []
) {
  const queryBody = {
    model: "mistralai/Mixtral-8x7B-Instruct-v0.1",
    temperature: 0.1,
    messages: [...messages, { role: "user", content: systemPrompt }],
  };

  const queryResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(queryBody),
    }
  );

  const queryData = (await queryResponse.json()) as ChatCompletion;
  const result = queryData.choices[0].message.content;
  // console.log({ queryData: result });
  return result?.replace(/[^a-zA-Z\d ]/g, "") ?? "";
}
