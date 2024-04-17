export type Document = {
  object: unknown;
  doc_id: string;
  doc_metadata: {
    file_name: string;
    [key: string]: unknown;
  };
};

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

export interface Chunk {
  object: unknown;
  score: number;
  document: Document;
  text: string;
  previous_texts: string[];
  next_texts: string[];
}

export interface ChatCompletion {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatChoice[];
  usage: Usage;
}

interface ChatChoice {
  index: number;
  message: {
    role: string;
    content: string;
  };
  finish_reason: string;
}

interface Usage {
  prompt_tokens: number;
  total_tokens: number;
  completion_tokens: number;
}

export type ToolArgs = {
  url?: string;
  query?: string;
  prompt?: string;
  input?: string;
  to_email?: string;
  subject?: string;
  body_markdown?: string;
  data?: any;
};

export type RetrieveDocsToolResult = {
  error?: string;
  data?: { description: string; rawData: string }[];
};

export interface Source {
  link: string;
}

export type ToolResult = {
  organic?: Source[];
  error?: string;
  choices?: {
    image_url?: string;
  }[];
  videoURL?: string;
  description?: string[];
};

export type ToolCall = {
  name: string;
  arguments?: ToolArgs;
  result?: ToolResult;
};

export type ToolCalls = {
  [callID: string]: ToolCall[];
};

interface JsonData {
  name: string;
  arguments?: {
    prompt?: string;
    query?: string;
    index_name?: string;
    doc_ids?: string[];
  };
  status?: string;
  content?: string;
  imageURL?: string;
  videoURL?: string;
}

export function getJsons(input: string): (object | null)[] | null {
  const splitted = input.split("\n");

  const jsonMatches = splitted.filter(
    (string) => string.startsWith("{") || string.startsWith("["),
  );

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          const jsonData: JsonData = JSON.parse(match.replace(/'/g, '"'));
          return jsonData;
        } catch (e) {
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractResponseWithoutTools(input: string): string {
  const jsonMatches = input?.match(/^\{(.+)?\}$/gm);
  if (!jsonMatches) {
    return input;
  }
  return jsonMatches.reduce((acc, jsonMatch) => {
    return acc.replace(jsonMatch, "");
  }, input);
}

// maybe break down to unique calls?

export function extractTools(input: string) {
  const chunks = input.split("\n");
  const tools: ToolCalls = chunks.reduce((acc, chunkContent) => {
    try {
      const chunk = JSON.parse(chunkContent);
      // maybe add some more determenistic check here like chunk.type === 'tool'
      if (chunk.id && chunk.name) {
        const callID = chunk.id;
        if (!acc[callID]) {
          acc[callID] = [];
        }
        acc[callID].push(chunk);
      }
      return acc;
    } catch (e) {
      return acc;
    }
  }, {} as ToolCalls);

  return tools;
}
