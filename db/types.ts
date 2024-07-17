import { agents, docs, messages, users } from "./schema";

export type User = typeof users.$inferSelect;
export type Agent = typeof agents.$inferInsert;

export type Message = typeof messages.$inferSelect;
export type MessageInsert = typeof messages.$inferInsert;

export type Doc = typeof docs.$inferSelect;
export type StrippedDoc = Omit<Doc, "embedding" | "rawData">;

export type Model = "aleria" | "deepseek";

export type ExtendedMessage = Message & {
  user?: {
    email: string;
  } | null;
};

export type Step = {
  name: string;
  details: string;
  isStarted: boolean;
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
  message_send: (payload: any) => Promise<void>;
  "message_stream-started": () => void;
  "message_stream-chunk": () => void;
  "message_stream-finish": () => void;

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

  chat_cleared: (payload: { agentId: string; ids: string[] }) => Promise<void>;

  agent_deleted: (payload: { agentId: string }) => Promise<void>;
  "agent_actions-edited": () => void;

  audio_transcripted: () => void;
  audio_summarized: () => void;

  dataroom_uploaded: () => void;
  dataroom_summarized: () => void;

  user_joined: () => void;
  memory_updated: () => void;

  expand_history: () => void;
  shrink_history: () => void;

  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string;
  }) => Promise<void>;

  workspace_plan_save: (payload: {
    workspaceId: string;
    plan: Plan;
  }) => Promise<void>;

  workspace_plan_saved: (payload: {
    workspaceId: string;
    agents: Agent[];
  }) => Promise<void>;

  workspace_execute: (payload: { workspaceId: string }) => Promise<void>;
  workspace_result: (payload: { workspaceId: string }) => Promise<void>;

  workspace_updated: () => void;
  "workspace_result_stream-chunk": () => void;
  "workspace_result_stream-finish": () => void;
  "workspace_plan_stream-chunk": () => void;
  "workspace_plan_stream-finish": () => void;
}

export interface ClientToServerEvents {
  message_send: (payload: MessageInsert) => void;

  message_edited: (payload: {
    agentId?: string;
    content: string;
    messageId?: string;
    model: Model;
  }) => void;

  message_removed: (payload: {
    id: string;
    model: Model;
    userId?: string | null;
  }) => void;

  message_reload: (payload: {
    agentId?: string;
    messageId: string;
    model: Model;
    userId?: string | null;
  }) => void;

  chat_cleared: (
    payload:
      | {
          event: string;
          agentId?: string | null;
          ids: string[];
        }
      | {
          event: string;
          agentId?: string;
          payload: {
            agentId?: string;
          };
        },
  ) => void;

  agent_deleted: (payload: {
    event: string;
    agentId?: string;
    payload: {
      agentId?: string;
    };
  }) => void;

  workspace_execute: (payload: {
    workspaceId: string;
    agentId?: string;
  }) => void;

  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string | null;
  }) => void;

  workspace_plan_save: (payload: {
    workspaceId: string;
    plan: Plan | null;
  }) => void;
}
