// don't touch
import { extractChinese, type Model } from "@aleria/db";
import { wsLogger } from "@aleria/ws/src/logger";

const logger = wsLogger();

type Callbacks = {
  onStart?: (controller: AbortController) => void;
  onToken?: (token: string, acc: string) => void;
  onAbort?: (acc: string) => void;
};

type Body = {
  chatId?: string;
  userId?: string;
  messages: { role: string; content: string | null }[];
  stream: boolean;
  max_tokens: number;
};

const baseUrl: Record<Model, string> = {
  aleria: process.env.API_URL!,
  qwen2_5: `https://api.r.aleria.cloud`,
  llama: `https://api.w.aleria.cloud`,
  aleria_voice: process.env.API_URL!,
  // fix: remove this shit
  aleria_th: "https://api.th.aleria.cloud",
};

function getOptionsByModel(
  model: Model,
  body: Body,
  userId: string,
  chatId: string | null,
) {
  const base = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-aleria-cache-id": userId + (chatId ? `_${chatId}` : ""),
    },
    body,
  };

  if (model === "qwen2_5") {
    return {
      ...base,
      body: JSON.stringify({
        ...base.body,
        model: "Qwen/Qwen2.5-72B-Instruct",
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 4096,
      }),
    };
  }

  if (model === "aleria") {
    return {
      ...base,
      body: JSON.stringify({
        ...base.body,
        model: "aleria",
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 8192,
      }),
    };
  }

  if (model === "aleria_voice") {
    return {
      ...base,
      body: JSON.stringify({
        ...base.body,
        model: "aleria",
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 512,
      }),
    };
  }

  if (model === "llama") {
    return {
      ...base,
      headers: {
        ...base.headers,
      },
      body: JSON.stringify({
        ...base.body,
        model: "meta-llama/Llama-3.1-405B-Instruct-FP8",
        max_tokens: 4096,
        stop: '["<|eot_id|>"]',
      }),
    };
  }

  // fix: remove this shit
  if (model === "aleria_th") {
    return {
      ...base,
      body: JSON.stringify({
        ...base.body,
        model: "aleria_th",
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 8192,
      }),
    };
  }
}

function getContent(model: Model, json: any) {
  const content = json.choices[0]?.delta?.content;

  if (process.env.NEXT_PUBLIC_EXTRACT_CHINESE) {
    return extractChinese(content);
  }

  return content;
}

export async function get({
  body,
  cbs,
  model,
  userId,
  chatId,
}: {
  body: Body;
  model: Model;
  userId?: string;
  chatId: string | null;
  cbs?: Callbacks;
}) {
  const url = `${baseUrl[model] || process.env.API_URL!}/v1/chat/completions`;
  let acc = "";

  try {
    logger.debug(`fetching ${url} with body `, body);

    const controller = new AbortController();
    const options = getOptionsByModel(model, body, userId!, chatId);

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

            if (json.finish_reason || token === undefined || token === "")
              return acc;

            acc = acc + token; // i don't like mutability, will fix later; upd: pox wave

            cbs?.onToken?.(token, acc);
          } catch (e) {
            logger.error("onChunk error: ", { e, chunk });
          }
        });
      }
    }

    return acc;
  } catch (error: any) {
    if (error.name === "AbortError" && cbs?.onAbort) {
      cbs?.onAbort(acc);
    }

    logger.error("cannot fetch response", { error });
  } finally {
  }
}
