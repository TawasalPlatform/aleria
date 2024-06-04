import { docs } from "./schema";

export type Doc = typeof docs.$inferSelect;
export type StrippedDoc = Omit<Doc, "embedding">;

export interface ChatMessage {
  id?: string;
  role: string;
  content: string;
  user?: { email: string };
  userId?: string;
}

export type MessageType = {
  id: string;
  agentId: string;
  userId?: string | null;
  role: string;
  content: string;
  timestamp?: string;
  user?: {
    email: string;
  } | null;
};

export type Message = MessageType | ChatMessage;
