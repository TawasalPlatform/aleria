export async function generateCompletion(
  messages: { role: string; content: string | null }[],
  temperature: number = 0.1,
  maxTokens: number = 4000,
) {
  try {
    const res = await fetch(`${process.env.API_URL}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: messages.map((message) => ({
          content: message.content,
          role: ["user", "assistant", "system"].includes(message.role)
            ? message.role
            : "tool",
        })),
        max_tokens: maxTokens,
        temperature,
        stream: false,
        model: "Qwen/Qwen2.5-72B-Instruct-AWQ",
      }),
    });

    const json = await res.json();
    return json.choices[0].message.content as string;
  } catch (err) {
    console.log("error generating completion: ", err);
  }
}
