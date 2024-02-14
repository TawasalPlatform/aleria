import { Message } from "ai";
import { ContentNode } from "@/components/Editor/types";

export type Agent = {
  name: string;
  description: string;
  instructions: string;
  knowledge: Knowledge[];
  id: string;
  history: Message[];
};

export type Knowledge = { name: string; doc_id: string };

export type Document = {
  object: {};
  doc_id: string;
  doc_metadata: {
    file_name: string;
    [key: string]: {};
  };
};

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatQuery {
  model: string;
  temperature: number;
  messages: ChatMessage[];
  max_tokens?: number;
  stream?: boolean;
  actions?: boolean;
  doc_ids?: string[];
  best_of?: number;
}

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

export type ChatMode = "retrieval" | "web";

export interface Completion {
  id: string;
  object: string;
  created: number;
  model: Record<string, unknown>; // You may want to specify a more specific type for "model"
  choices: Choice[];
}

export interface ChatCompletion {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatChoice[];
  usage: Usage;
}

interface Choice {
  finish_reason: string;
  delta: {
    content: string;
  };
  text: string;
  sources: Source[];
  index: number;
}

interface ChatChoice {
  index: number;
  message: {
    role: string;
    content: string;
  };
  finish_reason: string;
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

interface Usage {
  prompt_tokens: number;
  total_tokens: number;
  completion_tokens: number;
}

export interface Slide {
  content: string;
}

export interface Presentation {
  id: string;
  created_at?: string;
  title: string;
  author: string;
  content?: string;
  slides: ContentNode[];
  knowledge: Knowledge[];
}

export type OpenAiChatCompletionResponse = {
  id: string;
  object: string;
  created: number;
  model: string;
  system_fingerprint: string;
  choices: {
    index: number;
    message: ChatMessage;
  }[];
};

export type OpenAiChatCompletionStreamingResponse =
  OpenAiChatCompletionResponse & {
    choices: {
      index: number;
      delta: {
        role: string;
        content: string;
      };
      finish_reason: string | null;
    }[];
  };
