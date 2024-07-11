import { type Model } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

const logger = wsLogger();

type Callbacks = {
  onStart?: () => void;
  onToken?: (token: string, total: string) => void;
  onFinish?: (completion: string) => void;
};

type Body = {
  agentId?: string;
  userId?: string;
  messages: { role: string; content: string }[];
  stream: boolean;
};

const baseUrl = {
  aleria: process.env.API_URL,
  deepseek: `https://api.deepseek.aleria.cloud`,
};

function getContent(model: Model, json: any) {
  if (model === "deepseek") {
    return json.choices[0]?.delta?.content;
  }

  return json.delta?.content;
}

export async function get({
  body,
  cbs,
  model,
  userId,
}: {
  body: Body;
  userId?: string;
  cbs?: Callbacks;
  model: Model;
}) {
  const url = `${baseUrl[model] || process.env.API_URL!}/v1/chat/completions`;

  try {
    logger.debug(`fetching ${url} with body `, body);

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-USER-ID": userId!,
        "X-REQUEST-ID": nanoid(),
        "X-AGENT-ID": body.agentId!,
      },
      body: JSON.stringify(body),
    };

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(
        (await response.text()) || "Failed to fetch the chat response.",
      );
    }

    if (!response.body) {
      throw new Error("The response body is empty.");
    }

    if (cbs?.onStart) cbs.onStart();

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let finished = false;
    let acc = "";

    while (!finished) {
      const { value, done } = await reader.read();
      const streamData = decoder.decode(value, { stream: true });
      const cleaned = streamData
        .replaceAll("data: ", "")
        .replaceAll("[DONE]", ""); // deepseek...

      if (done) {
        finished = true;
      } else {
        cleaned.split("\n").forEach((chunk) => {
          if (!chunk) return;

          try {
            const json = JSON.parse(chunk);
            const token = getContent(model, json);

            if (json.finish_reason || token === undefined) return acc;

            acc = acc + token; // i don't like mutability, will fix later

            cbs?.onToken?.(token, acc);
          } catch (e) {
            logger.error("onChunk error: ", { e, chunk });
          }
        });
      }
    }
    if (cbs?.onFinish) cbs.onFinish(acc);
    return acc;
  } catch (error) {
    logger.error("cannot fetch response", { error });
  } finally {
  }
}
