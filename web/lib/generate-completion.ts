import { User } from "@aleria/db";
import { sendCompletionReport } from "./report";

export async function generateCompletion(
  messages: { role: string; content: string | null }[],
  temperature: number = 0.1,
  maxTokens: number = 4000,
  user?: Partial<User>,
) {
  try {
    const chatRoles = ["user", "assistant", "system"];

    const res = await fetch(`${process.env.API_URL}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: messages.map((message) => ({
          content: message.content,
          role: chatRoles.includes(message.role) ? message.role : "tool",
        })),
        max_tokens: maxTokens,
        temperature,
        stream: false,
        model: "aleria",
      }),
    });

    const json = await res.json();
    return json.choices[0].message.content as string;
  } catch (err) {
    await sendCompletionReport({
      message: `generate completion failed: ${err}`,
      user,
    });
    console.log("error generating completion: ", err);
  }
}
