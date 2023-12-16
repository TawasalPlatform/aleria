import { ChatCompletion } from "openai/resources";

export async function queryWithSystemPrompt(systemPrompt: string) {
  const queryBody = {
    model: "TheBloke/Mistral-7B-Instruct-v0.2-AWQ",
    temperature: 0.1,
    messages: [{ role: "user", content: systemPrompt }],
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
