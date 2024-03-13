import { Message } from "ai";

export type Agent = {
  name: string;
  description: string;
  instructions: string;
  knowledge: Knowledge[];
  id: string;
  history: Message[];
  actions_prompt: string;
  created_at?: string;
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
  role: string;
  content: string;
}

export interface ChatQuery {
  model: string;
  temperature: number;
  messages: ChatMessage[];
  user_id: string;
  max_tokens?: number;
  stream?: boolean;
}

export interface Chunk {
  object: {};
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
