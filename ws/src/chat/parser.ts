// don't touch
import {
  extractChinese,
  models,
  sendCompletionReport,
  User,
  type Model,
} from "@aleria/db";
import { fetchControllers } from "@aleria/ws/src/chats/send";
import { wsLogger } from "@aleria/ws/src/logger";

const logger = wsLogger();

type Body = {
  chatId?: string;
  userId?: string;
  messages: { role: string; content: string | null }[];
  stream: boolean;
  max_tokens?: number;
};

function getOptionsByModel(
  model: Model,
  body: Body,
  userId: string,
  chatId?: string | null,
) {
  const base = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-aleria-cache-id": userId + (chatId ? `_${chatId}` : ""),
    },
    body,
  };

  if (model === "aleria") {
    return {
      ...base,
      body: JSON.stringify({
        model: models[model].name,
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 8192,
        ...base.body,
      }),
    };
  }

  if (model === "aleria_thinking") {
    return {
      ...base,
      body: JSON.stringify({
        model: models[model].name,
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 30000,
        ...base.body,
      }),
    };
  }

  if (model === "aleria_voice") {
    return {
      ...base,
      body: JSON.stringify({
        model: models[model].name,
        temperature: 0.7,
        top_p: 0.8,
        repetition_penalty: 1.05,
        max_tokens: 512,
        ...base.body,
      }),
    };
  }
}

function getContent(json: any) {
  const content = json.choices[0]?.delta?.content;

  if (process.env.NEXT_PUBLIC_EXTRACT_CHINESE) {
    return extractChinese(content);
  }

  return content;
}

export async function get({
  body,
  model,
  userId,
  chatId,
  onStart,
  onToken,
  onFinish,
  onAbort,
  user,
  responseMessageId,
}: {
  body: Body;
  model: Model;
  userId?: string;
  chatId?: string | null;
  onStart?: (controller: AbortController) => void;
  onToken?: (token: string, acc: string) => void;
  onFinish?: (acc: string) => void;
  onAbort?: (acc: string) => void;
  user?: Partial<User>;
  responseMessageId?: string;
}) {
  console.log(models, model);
  const url = `${models[model]?.url || process.env.API_URL!}/v1/chat/completions`;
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

    if (onStart) onStart(controller);

    fetchControllers.set(
      `${chatId || "feed"}:${responseMessageId}`,
      controller,
    );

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
        onFinish?.(acc);
      } else {
        cleaned.split("\n").forEach((chunk) => {
          if (!chunk) return;

          try {
            const json = JSON.parse(chunk);
            const token = getContent(json);

            if (json.finish_reason || token === undefined || token === "")
              return acc;

            acc = acc + token; // i don't like mutability, will fix later; upd: pox wave

            onToken?.(token, acc);
          } catch (e) {
            logger.error("onChunk error: ", { e, chunk });
          }
        });
      }
    }

    return acc;
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.log("ON ABORT");
      onAbort?.(acc);
    } else {
      await sendCompletionReport({
        message: `generate completion failed: ${error}`,
        user,
        chatId,
        origin: "chat",
      });
    }

    logger.error("cannot fetch response", { error });
  } finally {
    fetchControllers.delete(`${chatId || "feed"}:${responseMessageId}`);
  }
}
