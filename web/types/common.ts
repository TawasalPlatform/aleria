import { Source } from "@/app/actions/search-source";
import { agents, logs } from "@aleria/drizzle";

export type Agent = typeof agents.$inferSelect;
export type Log = typeof logs.$inferSelect & { extra: any };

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
  imageURL?: string;
  videoURL?: string;
  description?: string[];
  data?: any[];
};

export type ToolCall = {
  name: string;
  arguments?: ToolArgs;
  result?: ToolResult;
};

export type ToolCalls = {
  [callID: string]: ToolCall[];
};
