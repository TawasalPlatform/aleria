import { Message } from "ai";

export type Agent = {
  name: string;
  description: string;
  instructions: string;
  knowledge: Knowledge[];
  id: string;
  history: Message[];
};

export type Knowledge = { name: string, doc_id: string }

export type Document = {
  object: {};
  doc_id: string;
  doc_metadata: {
    file_name: string;
    [key: string]: {};
  };
};

export interface Chunk {
  object: {};
  score: number;
  document: Document;
  text: string;
  previous_texts: string[];
  next_texts: string[];
}

export interface ChunksResponse {
  object: unknown;
  model: unknown;
  data: Chunk[];
}

export type ChatMode = "knowledge" | "web"