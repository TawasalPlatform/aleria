// this should be a separate npm package named "common" - we have a lot of ts functions we reuse across repo, for now its here
import { Model, User } from "./types";

export const models: Record<Model, { url: string; name: string }> = {
  aleria: { url: process.env.API_URL!, name: "aleria" },
  qwen2_5: {
    url: `https://api.r.aleria.com`,
    name: "Qwen/Qwen2.5-72B-Instruct",
  },
  llama: {
    url: `https://api.w.aleria.com`,
    name: "meta-llama/Llama-3.1-405B-Instruct-FP8",
  },
  aleria_voice: {
    url: process.env.API_URL!,
    name: "aleria",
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
};

interface Message {
  role: string;
  content: string | null;
}

interface CompletionRequest {
  messages: Message[];
  origin?: string;
  model?: Model;
  user?: Partial<User>;
  chatId?: string | null;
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

export async function generateCompletion(request: CompletionRequest) {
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
        messages: request.messages.map((message) => ({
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
  } catch (err) {
    await sendCompletionReport({
      message: `generate completion failed: ${err}`,
      user: request?.user,
      chatId: request?.chatId,
      origin: request?.origin,
    });
    console.error("Error generating completion: ", err);
  }
}

export async function sendCompletionReport({
  message,
  user,
  chatId,
  origin,
}: {
  message: string;
  user?: Partial<User>;
  chatId?: string | null;
  origin?: string;
}) {
  const formData = new FormData();

  const link = chatId
    ? `${process.env.PUBLIC_URL}/chats/${chatId}`
    : `${process.env.PUBLIC_URL}/`;

  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-85450");
  formData.append(
    "text",
    `${message} \n user: ${user?.email} \n link: ${link} \n origin: ${origin}`,
  );

  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_MONITORING_BOT_KEY}/sendMessage`,
      {
        headers: { accept: "application/json" },
        method: "POST",
        body: formData,
      },
    );
    if (!response.ok) {
      console.log(await response.text());
    }
  } catch (err) {
    console.log(`error sending report to tawasal completion bot: ${err}`);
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
