import { Model } from "@/app/api/chat/route";
import logger from "@/lib/logger";
import { ChatQuery } from "@/types/common";
import { nanoid } from "nanoid";

export async function getChatResponse(
  chatBody: ChatQuery,
  userID: string,
  agentID: string,
  model: Model,
) {
  const url = `${model === "aleria" ? process.env.NEXT_PUBLIC_API_URL : "https://api.deepseek.aleria.cloud"}/v1/chat/completions`;
  // logger.log("inside getChatResp: ", { url, chatBody });

  console.log(url);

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
    logger.error("cannot fetch response", { error });
    throw error;
  }
}
