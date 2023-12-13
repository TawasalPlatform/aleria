export type Config = {
  name: string;
  description: string;
  instructions: string;
  knowledge: Knowledge[];
  id: string;
};

export type Knowledge = { name: string, doc_id: string }

export type ConfigAction =
  | { type: "ADD_CONFIG"; payload: Config }
  | { type: "DELETE_CONFIG"; payload: string }
  | { type: "INIT"; payload: Config[] };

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
