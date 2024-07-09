import { docs, users } from "./schema";

export type User = typeof users.$inferSelect;
export type Doc = typeof docs.$inferSelect;
export type StrippedDoc = Omit<Doc, "embedding" | "rawData">;

export type Model = "aleria" | "deepseek";
export interface ChatMessage {
  id?: string;
  role: string;
  content: string;
  user?: { email: string };
  userId?: string;
  timestamp?: string;
}

export type MessageType = {
  id: string;
  agentId: string | null;
  userId?: string | null;
  role: string;
  content: string;
  timestamp?: string;
  user?: {
    email: string;
  } | null;
};

export type Message = MessageType | ChatMessage;

export type Step = {
  name: string;
  details: string;
  agentId?: string;
  result?: string;
};

export type Plan = {
  objective: string;
  result?: string;
  steps: Step[];
};

export interface SocketData {
  userId: string;
  user: User;
  logger: {
    log: (message: string, data?: any) => void;
    error: (message: string, data?: any) => void;
  };
}

export interface InterServerEvents {}

export interface ServerToClientEvents {
  message_new: () => void;
  "message_stream-started": () => void;
  "message_stream-chunk": () => void;
  "message_stream-finish": () => void;
  workspace_updated: () => void;
  "workspace_result_stream-chunk": () => void;
  "workspace_result_stream-finish": () => void;
  "workspace_plan_stream-chunk": () => void;
  "workspace_plan_stream-finish": () => void;

  chat_cleared: (payload: { agentId: string; ids: string[] }) => Promise<void>;
  agent_deleted: (payload: { agentId: string }) => Promise<void>;
  "agent_actions-edited": () => void;
  audio_transcripted: () => void;
  audio_summarized: () => void;

  dataroom_uploaded: () => void;
  dataroom_summarized: () => void;

  user_joined: () => void;
  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string;
  }) => Promise<void>;
  memory_updated: () => void;
  expand_history: () => void;
  shrink_history: () => void;
  message_removed: (payload: { agentId: string; id: string }) => Promise<void>;
  message_edited: (payload: {
    agentId: string | null;
    messageId: string;
    content: string;
    model: Model;
  }) => Promise<void>;
  message_reload: (payload: {
    agentId: string | null;
    messageId: string;
    model: Model;
  }) => Promise<void>;
  message_send: (payload: any) => Promise<void>;
  workspace_plan_save: (payload: {
    workspaceId: string;
    plan: Plan;
  }) => Promise<void>;
  workspace_execute: (payload: { workspaceId: string }) => Promise<void>;
  workspace_result: (payload: { workspaceId: string }) => Promise<void>;
}
export interface ClientToServerEvents {
  message_send: (payload: {
    agentId: string | undefined;
    model: Model;
    message: string;
    role: string;
    withActions: boolean;
    feed: boolean | undefined;
  }) => void;

  message_edited: (payload: {
    agentId: string | undefined;
    content: string;
    messageId: string | undefined;
    model: Model;
  }) => void;

  message_removed: (payload: {
    id: string;
    model: Model;
    userId: string | null | undefined;
  }) => void;

  message_reload: (payload: {
    agentId: string | undefined;
    messageId: string;
    model: Model;
    userId: string | null | undefined;
  }) => void;

  chat_cleared: (
    payload:
      | {
          event: string;
          agentId: string | undefined;
          ids: string[];
        }
      | {
          event: string;
          agentId: string | undefined;
          payload: {
            agentId: string | undefined;
          };
        },
  ) => void;

  agent_deleted: (payload: {
    event: string;
    agentId: string | undefined;
    payload: {
      agentId: string | undefined;
    };
  }) => void;

  workspace_execute: (payload: { workspaceId: string }) => void;

  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string | null;
  }) => void;

  workspace_plan_save: (payload: {
    workspaceId: string;
    plan: Plan | null;
  }) => void;
}
