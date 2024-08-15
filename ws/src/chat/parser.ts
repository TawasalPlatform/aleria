// don't touch
import { type Model } from "@aleria/db";
import { wsLogger } from "@aleria/ws/src/logger";
import { nanoid } from "nanoid";

const logger = wsLogger();

type Callbacks = {
  onStart?: (controller: AbortController) => void;
  onToken?: (token: string, total: string) => void;
};

type Body = {
  chatId?: string;
  userId?: string;
  messages: { role: string; content: string | null }[];
  stream: boolean;
  max_tokens: number;
};

const baseUrl = {
  aleria: process.env.API_URL,
  deepseek: `https://api.deepseek.aleria.cloud`,
  llama: `http://87.120.213.9:8000`,
  llama70b: `https://api.w.aleria.cloud`,
  "neuralmagic/Qwen2-72B-Instruct-FP8": "http://aleria-api:8888",
};

function optionsByModel(model: Model, body: any, userId?: string) {
  const base = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body,
  };

  if (model === "llama") {
    return {
      ...base,
      headers: {
        ...base.headers,
        Authorization: `Bearer 921d79222e99962240e185ebf42db6f06b68ed75df4c364fe9b5ba17200a095f`,
      },
      body: JSON.stringify({
        ...base.body,
        model: "meta-llama/Meta-Llama-3.1-405B-Instruct",
        max_tokens: 4096,
        stop: '["<|eot_id|>"]',
      }),
    };
  }

  if (model === "llama70b") {
    return {
      ...base,
      headers: {
        ...base.headers,
        Authorization: `Bearer 921d79222e99962240e185ebf42db6f06b68ed75df4c364fe9b5ba17200a095f`,
      },
      body: JSON.stringify({
        ...base.body,
        model: "meta-llama/Meta-Llama-3.1-70B-Instruct",
        max_tokens: 4096,
        stop: '["<|eot_id|>"]',
      }),
    };
  }

  if (model === "neuralmagic/Qwen2-72B-Instruct-FP8") {
    return {
      ...base,
      body: JSON.stringify({
        ...base.body,
        model: "neuralmagic/Qwen2-72B-Instruct-FP8",
        max_tokens: 4096,
      }),
    };
  }

  return {
    ...base,
    headers: {
      ...base.headers,
      "X-USER-ID": userId!,
      "X-REQUEST-ID": nanoid(),
      "X-CHAT-ID": body.chatId!,
    },
    body: JSON.stringify(body),
  };
}

function getContent(model: Model, json: any) {
  if (
    model === "deepseek" ||
    model === "llama" ||
    model === "llama70b" ||
    model === "neuralmagic/Qwen2-72B-Instruct-FP8"
  ) {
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

    const controller = new AbortController();

    const options = optionsByModel(model, body, userId);
    const response = await fetch(url, {
      signal: controller.signal,
      ...options,
    });

    if (!response.ok) {
      throw new Error(
        (await response.text()) || "Failed to fetch the chat response.",
      );
    }

    if (!response.body) {
      throw new Error("The response body is empty.");
    }

    if (cbs?.onStart) cbs.onStart(controller);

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

            acc = acc + token; // i don't like mutability, will fix later; upd: pox wave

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
