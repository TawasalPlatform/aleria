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

export interface Completion {
  id: string;
  object: string;
  created: number;
  model: Record<string, unknown>; // You may want to specify a more specific type for "model"
  choices: Choice[];
}

interface Choice {
  finish_reason: string;
  delta: {
    content: string;
  };
  message: {
    role: string;
    content: string;
  };
  sources: Source[];
  index: number;
}

interface Source {
  object: Record<string, unknown>; // You may want to specify a more specific type for "object"
  score: number;
  document: {
    object: Record<string, unknown>; // You may want to specify a more specific type for "object"
    doc_id: string;
    doc_metadata: {
      [key: string]: Record<string, unknown>; // You may want to specify a more specific type for "string"
    };
  };
  text: string;
  previous_texts: string[];
  next_texts: string[];
}