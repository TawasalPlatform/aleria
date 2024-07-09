import { ChatMessage } from "@aleria/db";

export async function generateCompletion(
  messages: ChatMessage[],
  temperature: number = 0.1,
  maxTokens: number = 4000,
) {
  try {
    const res = await fetch("https://api.r.aleria.cloud/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
        max_tokens: maxTokens,
        temperature,
        stream: false,
        actions: false,
      }),
    });

    const json = await res.json();

    return json.message as string;
  } catch (err) {
    console.log("error generating completion: ", err);
  }
}
