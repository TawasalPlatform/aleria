import { Source } from "@/components/Chat/RenderChunks/SearchSource";
import { agents, logs } from "@aleria/drizzle";

export type Agent = typeof agents.$inferSelect;
export type Log = typeof logs.$inferSelect & { extra: any };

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
  series?: any;
};

export type RetrieveDocsToolResult = {
  error?: string;
  data?: { description: string; rawData: string }[];
};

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
