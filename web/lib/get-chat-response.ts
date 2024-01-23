import { ChatQuery } from "@/types/common";

export async function getChatResponse(chatBody: ChatQuery) {
  try {
    return await fetch(
      // `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
      "https://aleria-mark.twl.ae/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(chatBody),
      }
    );
  } catch (err) {
    console.log("while fetching response", err);
    throw err;
  }
}
