import { type Message } from "@aleria/db";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

const logger = wsLogger();

type Callbacks = {
  onStart?: () => void;
  onToken?: (token: string, total: string) => void;
};

type Body = {
  agentId?: string; // fix: → agentId
  userId?: string;
  messages: Message[];
};
export async function get({
  body,
  cbs,
  model,
  userId,
}: {
  body: Body;
  userId?: string;
  cbs?: Callbacks;
  model: "aleria" | "deepseek";
}) {
  const url = `${model === "aleria" ? process.env.API_URL : "https://api.deepseek.aleria.cloud"}/v1/chat/completions`;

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

      if (done) {
        finished = true;
      } else {
        streamData.split("\n").forEach((chunk) => {
          if (!chunk) {
            return;
          }
          try {
            logger.debug("stream chunk arrived:", { chunk });
            const json = JSON.parse(chunk);

            const token = json.delta?.content;

            if (json.finish_reason || token === undefined) return acc;

            acc = acc + token; // i don't like mutability, will fix later

            cbs?.onToken?.(token, acc);
          } catch (e) {
            logger.error("onChunk error: ", { e, chunk });
          }
        });
      }
    }

    return acc;
  } catch (error) {
    logger.error("cannot fetch response", { error });
  } finally {
  }
}
