import { ChatQuery } from "@/types/common";

export async function getChatResponse(chatBody: ChatQuery) {
  console.log('inside getChatResp: ', chatBody)
  try {
    return await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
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
