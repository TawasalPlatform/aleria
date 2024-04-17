import { nanoid } from "nanoid";

export interface ChatMessage {
  role: string;
  content: string;
}

export interface ChatQuery {
  model: string;
  temperature: number;
  messages: ChatMessage[];
  max_tokens?: number;
  stream?: boolean;
}

export async function getChatResponse(
  chatBody: ChatQuery,
  userID: string,
  agentID: string,
) {
  const url = `${process.env.API_URL}/v1/chat/completions`;
  // console.log("inside getChatResp: ", { url, chatBody });

  try {
    return await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-USER-ID": userID,
        "X-REQUEST-ID": nanoid(),
        "X-AGENT-ID": agentID,
      },
      body: JSON.stringify(chatBody),
    });
  } catch (error) {
    console.error("cannot fetch response", { error });
    throw error;
  }
}
