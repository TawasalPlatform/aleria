import { workspaces, type Message } from "@aleria/db";

export type { Message } from "@aleria/db";

export type Workspace = typeof workspaces.$inferSelect;

export type Log = {
  id: string;
  message: string;
  domain: string;
  timestamp: number;
  extra: any;
};

export interface ChatMessage {
  userId: string | null;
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

export interface Source {
  title: string;
  link: string;
  snippet: string;
}

export type Socket = {
  on: (event: string, cb: (payload: any) => void) => void;
};

export type GroupedMessages = {
  date: string;
  messages: Message[];
}[];

export interface Block {
  id: string;
  type: string;
  value: {
    id: string;
    type: string;
    props: {
      nodeType: string;
    };
    children: {
      text: string;
    }[];
  }[];
  meta: {
    order: string;
    depth: string;
  };
}
