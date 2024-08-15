import {
  attendees,
  calendars,
  chatKind,
  chats,
  docs,
  events,
  messages,
  steps,
  teams,
  users,
  workspaceStrategies,
  workspaces,
} from "./schema";

export type User = typeof users.$inferSelect;
export type Chat = typeof chats.$inferInsert;

export type Message = typeof messages.$inferSelect;
export type MessageInsert = typeof messages.$inferInsert;

export type Calendar = typeof calendars.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Attendee = typeof attendees.$inferSelect;
export type Team = typeof teams.$inferSelect;

export type ExtendedTeam = Team & {
  members: User[] | undefined;
};

export type ExtendedEvent = Event & {
  attendees: { attendee: Attendee }[];
};

export type Doc = typeof docs.$inferSelect;
export type StrippedDoc = Omit<Doc, "embedding" | "rawData">;

export type ChatKind = (typeof chatKind.enumValues)[number];
export type UserRoles = (typeof chatKind.enumValues)[number];

export type Model =
  | "aleria"
  | "deepseek"
  | "llama"
  | "llama70b"
  | "neuralmagic/Qwen2-72B-Instruct-FP8";

export type ExtendedMessage = Message & {
  user?: {
    email: string;
  } | null;
};

export type GeneratedStep = {
  name: string;
  details: string;
};
export type Step = typeof steps.$inferSelect;

export type Workspace = typeof workspaces.$inferSelect;
export type WorkspaceWithSteps = Workspace & { steps: Step[] };

export type WorkspaceStrategy = typeof workspaceStrategies.$inferSelect;
export type DbOrGeneratedStep = Step | GeneratedStep;

export interface SocketData {
  userId: string;
  user: {
    email: string;
    id: string;
  };
  logger: {
    log: (message: string, data?: any) => void;
    error: (message: string, data?: any) => void;
  };
  fetchControllers: Record<string, AbortController>;
}

export interface InterServerEvents {}

export interface ServerToClientEvents {
  message_new: () => void;
  message_send: (payload: any) => Promise<void>;
  "message_stream-started": () => void;
  "message_stream-chunk": () => void;
  "message_stream-finish": () => void;

  message_removed: (payload: { chatId: string; id: string }) => Promise<void>;

  message_reload: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    model: Model;
  }) => Promise<void>;

  chat_cleared: (payload: {
    chatId?: string | null;
    ids: string[];
  }) => Promise<void>;

  new_reflection: () => void;

  chat_repinned: (payload: { userId: string; chatId: string }) => void;

  chat_deleted: (payload: {
    event: string;
    chatId?: string;
    payload: {
      chatId?: string;
    };
  }) => void;

  "chat_actions-edited": () => void;

  audio_transcripted: () => void;
  audio_summarized: () => void;
  dataroom_open: () => void;
  file_download: () => void;

  dataroom_uploaded: () => void;
  dataroom_summarized: () => void;

  open_file: () => void;

  user_joined: () => void;
  memory_updated: () => void;

  expand_history: () => void;
  shrink_history: () => void;
  email_sent: (payload: {
    to_email: string;
    userId: string;
    chatId: string | null;
  }) => void;

  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string | null;
  }) => void;

  workspace_plan_save: (payload: {
    workspaceId: string;
    steps: DbOrGeneratedStep[];
  }) => Promise<void>;

  workspace_plan_saved: (payload: { workspaceId: string }) => Promise<void>;

  workspace_execute_step: (payload: {
    workspaceId: string;
    chatId?: string;
  }) => Promise<void>;

  workspace_summarize_step: (payload: {
    workspaceId: string;
    chatId?: string;
  }) => Promise<void>;

  workspace_result: (payload: { workspaceId: string }) => Promise<void>;

  workspace_updated: () => void;
  "workspace_result_stream-chunk": () => void;
  "workspace_result_stream-finish": () => void;
  "workspace_plan_stream-chunk": () => void;
  "workspace_plan_stream-finish": () => void;
  workspace_revert: (payload: {
    workspaceId: string;
    stepId: string;
    messageId: string;
  }) => Promise<void>;

  stop_stream: () => void;

  file_copied: () => void;
  folder_created: () => void;
  file_deleted: () => void;
  file_moved: () => void;
  file_renamed: () => void;
}

export interface ClientToServerEvents {
  stop_stream: (payload: { chatId?: string | null }) => void;

  message_send: (payload: MessageInsert) => void;

  message_edited: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    content: string;
    model: Model;
  }) => Promise<void>;

  message_removed: (payload: { chatId: string; id: string }) => Promise<void>;

  message_reload: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    model: Model;
  }) => Promise<void>;

  chat_cleared: (payload: {
    chatId?: string | null;
    ids: string[];
  }) => Promise<void>;

  chat_deleted: (payload: {
    event: string;
    chatId: string;
    payload: {
      chatId?: string;
    };
  }) => Promise<void>;

  chat_repinned: (payload: {
    event: string;
    chatId?: string;
    payload: {
      chatId?: string;
    };
  }) => Promise<void>;

  workspace_execute_step: (payload: {
    workspaceId: string;
    chatId?: string;
  }) => void;

  workspace_summarize_step: (payload: {
    workspaceId: string;
    chatId?: string;
  }) => void;

  workspace_plan: (payload: {
    workspaceId: string;
    prompt: string | null;
  }) => Promise<void>;

  workspace_plan_save: (payload: {
    workspaceId: string;
    steps: DbOrGeneratedStep[];
  }) => void;

  workspace_result: (payload: { workspaceId: string }) => void;

  workspace_revert: (payload: {
    workspaceId: string;
    stepId: string;
    messageId: string;
  }) => Promise<void>;
}
