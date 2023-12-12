export type Config = {
    name: string;
    description: string;
    instructions: string;
    starters: string[];
    knowledge: string[];
    id: string;
}


export type ConfigAction =
    | { type: 'ADD_CONFIG'; payload: Config }
    | { type: 'DELETE_CONFIG'; payload: string }
    | { type: 'INIT'; payload: Config[] }

export type Document = {
    object: {};
    doc_id: string;
    doc_metadata: {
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
};

export interface ChunksResponse {
    object: unknown,
    model: unknown,
    data: Chunk[]
}