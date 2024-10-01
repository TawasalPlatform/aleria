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
        messages,
        max_tokens: maxTokens,
        temperature,
        stream: false,
        model: "Qwen/Qwen2-72B-Instruct",
      }),
    });

    const json = await res.json();

    return json.message as string;
  } catch (err) {
    console.log("error generating completion: ", err);
  }
}
