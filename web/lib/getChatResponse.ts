import { ChatQuery } from "@/types/common";
import { nanoid } from "nanoid";

export async function getChatResponse(
  chatBody: ChatQuery,
  userID: string,
  agentID: string,
) {
  console.log('inside getChatResp: ', chatBody)
  try {
    return await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-USER-ID": userID,
          "X-REQUEST-ID": nanoid(),
          "X-AGENT-ID": agentID,
        },
        body: JSON.stringify(chatBody),
      },
    );
  } catch (err) {
    console.log("while fetching response", err);
    throw err;
  }
}
