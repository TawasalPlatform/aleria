// this should be a separate npm package named "common" - we have a lot of ts functions we reuse across repo, for now its here
import { Model, User } from "./types";

export { report, sendCompletionReport } from "./report";

export const imagesExts = [".png", ".gif", ".jpg", ".jpeg"];
export const tablesExts = [".csv", ".xlsx", ".xls"];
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
  // aleria_thinking: {
  //   url: `http://87.120.213.185:8000`,
  //   name: "aleria_thinking",
  // },
  aleria_thinking: {
    url: `https://api.thinking.aleria.com`,
    name: "aleria_thinking",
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

export function getContentWithoutFunctionCall(content: string = "") {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export function extractResponseWithoutActions(input: string): string {
  const jsonMatches = input?.match(/^\{(.+)?\}$/gm);

  if (!jsonMatches) {
    return input || "";
  }

  return jsonMatches.reduce((acc, jsonMatch) => {
    return acc.replace(jsonMatch, "");
  }, input);
}

export function getContentSeparatedByThinking(
  model: Model,
  content: string = "",
  extractActions: boolean = true,
  role: string = "assistant",
) {
  if (model === "aleria_thinking" && role === "assistant") {
    const [thoughts, response] = (content || "")
      .replaceAll("<think>", "")
      .split("</think>");

    // 03:18 am, i know
    const finalResponse = extractActions
      ? extractResponseWithoutActions(getContentWithoutFunctionCall(response))
      : response;

    return [
      extractResponseWithoutActions(
        getContentWithoutFunctionCall(thoughts),
      ).trim(),

      finalResponse,
    ];
  }

  const finalResponse = extractActions
    ? extractResponseWithoutActions(getContentWithoutFunctionCall(content))
    : content;

  return [, finalResponse];
}

export async function generateName(prompt: string) {
  const messages = [
    {
      role: "system",
      content: `You are a highly skilled assistant who specializes in creating concise and clear titles for plans. Your task is to generate a title based on a given idea for a plan. The title should be succinct, capturing the essence of the idea in a clear and engaging manner. DO NOT USE QUOTES AROUND YOUR ANSWER, DO NOT USE "" AT ALL.

  Guidelines:
  1. Focus on creating a title that is clear and to the point.
  2. Maintain the main elements of the idea provided.
  3. Ensure the title is engaging and professional.
  4. Output WITHOUT quotes, DO NOT USE ""
  5. Maximum 5 words
  6. PROVIDE ONLY READY TO USE TITLE
  7. DON'T ANSWER TO TEXT, IT IS NOT HELPFUL AND YOU WILL BE FIRED

  # Input Example:
  "plan trip to korea for 5 people"

  # Expected Output:
  Trip to Korea for Group of 5

  # Input Example:
  "Find the answer that best matches the stem pair in the analogy.

  SEDATIVE :: DROWSINESS
  epidemic : contagiousness
  vaccine : virus
  laxative : drug
  anesthetic : numbness
  therapy : psychosis"

  # Expected Output:
  Analyzing Analogical Relationships`,
    },
    {
      role: "system",
      content: `generate title for this request:\n${prompt}`,
    },
  ];

  return await generateCompletion({ messages, model: "aleria" });
}
