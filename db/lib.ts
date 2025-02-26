// this should be a separate npm package named "common" - we have a lot of ts functions we reuse across repo, for now its here
import { sendCompletionReport } from "./report";
import { Model, User } from "./types";

export { report, sendCompletionReport } from "./report";

export const imagesExts = [".png", ".gif", ".jpg", ".jpeg"];
export const tablesExts = [".csv"];
export const documentsExts = [".pdf", ".docx", ".doc", ".txt", ".html"];
export const archivesExts = [".zip"];
export const uploadableExts = [
  ...imagesExts,
  ...tablesExts,
  ...documentsExts,
  ...archivesExts,
];
export const parseableExtensions = [...tablesExts, ...documentsExts];

export const models = {
  aleria: { url: process.env.API_URL!, name: "aleria" },
  aleria_voice: {
    url: `http://87.120.213.30:8000`,
    name: "aleria_voice",
  },
  qwen2_5: {
    url: `https://api.r.aleria.com`,
    name: "Qwen/Qwen2.5-72B-Instruct",
  },
  llama: {
    url: `https://api.w.aleria.com`,
    name: "meta-llama/Llama-3.1-405B-Instruct-FP8",
  },
  aleria_th: {
    url: `https://api.th.aleria.com`,
    name: "aleria_th",
  },
  aleria_thx: {
    url: `http://87.120.213.28:8000`,
    name: "aleria_thx",
  },
  aleria_thxl: {
    url: "http://87.120.213.29:8000",
    name: "aleria_thxl",
  },
  aleria_code: {
    url: "http://87.120.213.30:8000",
    name: "aleria_code",
  },
  aleria_exp: {
    url: "https://api.thx2.aleria.com",
    name: "deepseek-ai/DeepSeek-R1",
  },
} as const;

interface Message {
  role: string;
  content: string | null;
}

interface CompletionRequest {
  messages: Message[];
  model?: Model;
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  n?: number;
  stream?: boolean;
  stop?: string | string[];
  presence_penalty?: number;
  frequency_penalty?: number;
  logit_bias?: { [token: string]: number };
}

export async function tokenizeMessages(request: CompletionRequest) {
  const model = request.model || "aleria";
  const prompt = request.messages.map((message) => message.content).join(" ");

  const response = await fetch(`${models[model].url}/tokenize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: models[model].name,
      prompt,
      add_special_tokens: true,
    }),
  });

  const { count, max_model_len } = await response.json();

  return { count, max_model_len };
}

export async function generateCompletion(
  request: CompletionRequest,
  user?: Partial<User>,
  origin?: string,
  chatId?: string | null,
) {
  const model = request.model || "aleria";
  const chatRoles = ["user", "assistant", "system"];

  try {
    const res = await fetch(`${models[model].url}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...request,
        messages: request.messages
          .filter((message) => message.content !== null)
          .map((message) => ({
            content: message.content,
            role: chatRoles.includes(message.role) ? message.role : "tool",
          })),
        stream: request.stream ?? false,
        model: models[model].name,
      }),
    });

    const json = await res.json();

    console.log({ completionResult: JSON.stringify(json) });

    return json.choices[0].message.content as string;
  } catch (err: any) {
    if (err.name !== "AbortError") {
      await sendCompletionReport({
        message: `generate completion failed: ${err}`,
        user,
        chatId,
        origin,
      });
    }
    console.error("Error generating completion: ", err);
  }
}

export function extractChinese(input: string) {
  const chineseCharactersRegex = /[\u4e00-\u9fff\u3000-\u303f]/g;
  return input.replace(chineseCharactersRegex, "");
}

export function checkChinese(input: string): boolean {
  const chineseCharactersRegex = /[\u4e00-\u9fff\u3000-\u303f]/g;
  return !!input.match(chineseCharactersRegex);
}

export const generateEmbedding = async (
  content: string | string[],
): Promise<{ data: number[][] }> => {
  try {
    const res = await fetch(
      `${process.env.TOOLS_API_URL!}/api/v1/generate-embedding`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      },
    );

    return await res.json();
  } catch (e) {
    console.error("error generating embedding: ", e);
    throw e;
  }
};

export function sanitizeForPostgres(value?: string | null) {
  return value
    ? value.replace(/[-/() \[\]{}<>@#%&*+=.,;:?!|\\^`~]/g, "_")
    : "_";
}
