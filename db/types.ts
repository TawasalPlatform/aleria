import { models } from "@aleria/db/lib";
import {
  attendees,
  books,
  calendars,
  chats,
  docs,
  events,
  messages,
  pushTokens,
  sessions,
  steps,
  subscriptions,
  teams,
  users,
  userSettings,
  usersToChats,
  workflows,
  workflowStrategies,
} from "./schema";

export type SessionValidationResult =
  | { session: Session & { token: string }; user: UserWithRoles }
  | { session: null; user: null };

export type Menu =
  | "workflows"
  | "dataroom"
  | "calendar"
  | "notes"
  | "books"
  | "mail";

export type Subscription = typeof subscriptions.$inferSelect;
export type Plan = "lite" | "pro" | "enterprise" | "ultimate";
export type Limits = Record<Plan, { storage: number; messages: number }>;

export type Session = typeof sessions.$inferSelect;
export type User = Omit<typeof users.$inferSelect, "password">;
export type UserSettings = typeof userSettings.$inferSelect;

export type UserWithRoles = User & {
  roles: UserRoles[];
};

export type ChatKind =
  | "dataroom"
  | "meeting"
  | "workflow"
  | "notes"
  | "books"
  | "mail";

export type DocKind =
  | "file"
  | "folder"
  | "chunk"
  | "url"
  | "email_attachment"
  | "sqltable"
  | "sqlconnection"
  | "csv";

export type UserRoles =
  | "whitelisted"
  | "1ihc"
  | "etisalat"
  | "superuser"
  | "deepthinker"
  | "orb"
  | "model_selector";
export type TeamRoles = "owner" | "member";
export type ChatRoles = "read" | "chat";

export type WorkflowStatus =
  | "pending"
  | "planning"
  | "completed"
  | "failed"
  | "executing";

export type ChatUser = typeof usersToChats.$inferSelect & {
  user: Pick<User, "email">;
};
export type Chat = typeof chats.$inferSelect & {
  usersToChats?: ChatUser[];
  rights?: ChatRoles;
};

export type Attachment = { preview: string; name: string };

export type Role = "system" | "user" | "assistant" | "tool";

export interface ChatMessage {
  role: Role;
  content: string | null;
}

export type Message = typeof messages.$inferSelect;
export type MessageInsert = typeof messages.$inferInsert;

export type PushToken = typeof pushTokens.$inferSelect;

export type Calendar = typeof calendars.$inferSelect;
export type Event = typeof events.$inferSelect;
export type EventInsert = typeof events.$inferInsert;
export type Attendee = typeof attendees.$inferSelect;
export type Team = typeof teams.$inferSelect;
export type Book = typeof books.$inferSelect;

//fixme the type should contain userToTeams additional fields in members
export type ExtendedTeam = Team & {
  members: User[] | undefined;
  sub?: Subscription;
};

export type ExtendedWorkflow = Workflow & {
  userId: string | null;
};

export type ExtendedEvent = Event & {
  attendees: { attendee: Attendee }[];
};

export type Doc = typeof docs.$inferSelect;
export type StrippedDoc = Omit<Doc, "embedding" | "rawData" | "archived"> & {
  isPinned?: boolean | null;
};
export type StrippedDocWithoutPath = Omit<StrippedDoc, "filePath">;
export type DocWithoutEmbedding = Omit<Doc, "embedding">;

export type Model = keyof typeof models;

export type ExtendedMessage = Message & {
  user?: {
    email: string;
  } | null;
};

export type GeneratedStep = {
  name: string;
  details: string;
  id?: string;
};
export type Step = typeof steps.$inferSelect;

export type Workflow = typeof workflows.$inferSelect;
export type WorkflowWithSteps = Workflow & { steps: Step[] };

export type WorkflowStrategy = typeof workflowStrategies.$inferSelect;
export type DbOrGeneratedStep = Step | GeneratedStep;

export type MessageChunk = {
  id: string;
  acc: string;
  chatId?: string;
  workflowId?: string;
  token: string;
  userId: string;
  role: string;
  voiceType?: string;
  voiceLang?: string;
};

export interface SocketData {
  userId: string;
  user: User;
  logger: {
    log: (message: string, data?: any) => void;
    error: (message: string, data?: any) => void;
  };
  fetchControllers: Record<string, AbortController>;
}

export type SocketEvents = InterServerEvents &
  ClientToServerEvents &
  ServerToClientEvents;

export interface InterServerEvents {
  send_email: (pyaload: {
    userId: string;
    to_email: string;
    body_markdown: string;
    subject: string;
    messageId: string;
    chatId: string | null;
  }) => void;
}

export interface ServerToClientEvents {
  message_new: (payload: Message) => void;
  message_send: (payload: {
    chatId?: string;
    content: string;
  }) => Promise<void>;
  "message_stream-started": (payload: { chatId?: string; id: string }) => void;
  "message_stream-chunk": (payload: MessageChunk) => void;
  "message_stream-finish": (payload: ExtendedMessage) => void;
  "message_stream-aborted": (payload: ExtendedMessage) => void;

  message_removed: (payload: {
    chatId: string | null;
    id: string;
  }) => Promise<void>;

  message_reload: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    model: Model;
  }) => Promise<void>;

  limit_reset: (payload: { userId: string }) => void;
  limit_exceeded: (payload: { userId: string }) => void;

  chat_name_updated: (payload: {
    userId: string;
    chatId: string;
    name?: string;
  }) => Promise<void>;

  chat_cleared: (payload: {
    chatId?: string | null;
    ids: string[];
  }) => Promise<void>;

  new_reflection: (payload: { userId: string }) => void;

  chat_repinned: (payload: { userId: string; chatId: string }) => void;

  chat_deleted: (payload: { chatId: string; userId: string }) => void;

  "chat_actions-edited": (payload: { chatId: string }) => void;

  audio_transcripted: (payload: { chatId: string }) => void;
  meeting_summarized: (payload: {
    id: string;
    userId: string;
    title: string;
    summary?: string;
    chatId: string;
  }) => void;

  dataroom_uploaded: (payload: {
    fileName?: string | undefined | null;
    files?: string[];
    chatId?: string | null;
    userId?: string | null;
  }) => void;
  dataroom_summarized: (payload: {
    fileName: string;
    doc_id: string;
    chatId?: string | null;
    userId?: string | null;
  }) => void;
  file_deleted: (payload: { chatId?: string; userId?: string }) => void;

  connections_updated: (payload: { userId: string }) => void;
  csv_error: (payload: {
    userId: string;
    error: string;
    docId: string;
    tableName: string;
    columns: string;
  }) => void;

  open_file: (payload: { fileName: string }) => void;

  user_joined: (payload: {
    email: string;
    userId: string;
    chatId?: string;
    chatName?: string | null;
  }) => void;

  collab_add: (payload: {
    email: string;
    userId: string;
    chatId: string;
    chatName: string | null;
  }) => void;

  collab_kick: (payload: {
    userId: string;
    chatId: string;
    chatName: string | null;
  }) => void;

  memory_updated: (payload: { userId: string; status?: string }) => void;

  expand_history: (payload: {
    messageIds: string[];
    id: string;
    userId: string;
  }) => void;
  shrink_history: (payload: {
    userId: string;
    messageIds: string[];
    id: string;
  }) => void;
  chart_changed: (payload: {
    userId: string;
    messageId: string;
    role: string;
    options: any;
  }) => void;
  email_sent: (payload: {
    to_email: string;
    userId: string;
    chatId: string | null;
  }) => void;

  workflow_created: (payload: { userId: string }) => Promise<void>;

  workflow_plan: (payload: { workflowId: string; prompt: string }) => void;

  workflow_plan_save: (payload: {
    workflowId: string;
    steps: DbOrGeneratedStep[];
  }) => Promise<void>;

  workflow_plan_saved: (payload: {
    workflowId: string;
    chatIds: string[];
  }) => Promise<void>;

  workflow_execute: (payload: {
    workflowId: string;
    chatId?: string;
  }) => Promise<void>;

  workflow_summarize_step: (payload: {
    workflowId: string;
    chatId?: string;
  }) => Promise<void>;

  workflow_result: (payload: { workflowId: string }) => Promise<void>;

  workflow_updated: () => void;
  "workflow_result_stream-chunk": () => void;
  "workflow_result_stream-finish": () => void;
  "workflow_plan_stream-chunk": (payload: MessageChunk) => void;
  "workflow_plan_stream-finish": (payload: {
    workflowId: string;
    acc: string;
  }) => void;

  workflow_revert: (payload: {
    workflowId: string;
    stepId: string;
    messageId: string;
  }) => Promise<void>;

  workflow_deleted: (payload: { userId: string }) => Promise<void>;

  stop_stream: () => void;

  file_copied: (payload: { chatId?: string }) => void;
  folder_created: (payload: { chatId?: string }) => void;
  file_moved: (payload: { chatId?: string }) => void;
  file_renamed: (payload: { chatId?: string | undefined }) => void;

  revalidate: (path: string) => void;

  new_member: (payload: {
    userId: string;
    email: string;
    teamId: string;
  }) => void;

  "generate_book-chunk": ({
    chatId,
    blockId,
    acc,
  }: {
    chatId: string;
    blockId: string;
    acc: string;
  }) => void;
  "generate_book-stream-finish": ({
    acc,
    blockId,
    chatId,
  }: {
    acc: string;
    blockId: string;
    chatId: string;
  }) => void;

  messages_forwarded: (payload: {
    forwardTo: string;
    userId?: string;
    chatId?: string;
  }) => void;

  workflow_completed: ({
    prompt,
    title,
    userId,
    result,
    elapsedSeconds,
    chatId,
    plan,
  }: {
    elapsedSeconds: number;
    plan?: Step[] | undefined;
    prompt?: string | null;
    userId?: string | null;
    title?: string;
    result?: string;
    chatId?: string;
  }) => void;

  go_to: (payload: { userId: string; address: string }) => Promise<void>;

  csv_uploaded: (payload: {
    userId: string;
    fileName: string;
    docId: string;
    chatId?: string | null;
  }) => void;

  csv_converted: (payload: {
    userId: string;
    fileName: string;
    docId: string;
    chatId?: string;
  }) => void;
}

export interface ClientToServerEvents {
  stop_stream: (payload: { chatId?: string | null }) => void;

  message_insert: (payload: MessageInsert) => void;
  message_send: (payload: MessageInsert) => void;

  message_edited: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    content: string;
    model: Model;
    chatKind?: ChatKind | null;
  }) => Promise<void>;

  message_removed: (payload: { id: string }) => Promise<void>;

  message_reload: (payload: {
    chatId?: string | null;
    messageId?: string | null;
    model: Model;
    chatKind?: ChatKind | null;
  }) => Promise<void>;

  upgrade_requested: (payload: {
    owner?: string;
    plan: string;
    feature: string;
  }) => void;

  chat_cleared: (payload: {
    chatId?: string | null;
    ids: string[];
  }) => Promise<void>;

  forward_messages: (payload: {
    messageIds: string[];
    forwardTo: string | undefined;
    chatId?: string | null;
  }) => Promise<void>;

  delete_chat: (payload: { chatId: string; userId: string }) => Promise<void>;

  chat_repinned: (payload: {
    chatId?: string;
    userId?: string;
  }) => Promise<void>;

  dataroom_create_database: (payload: {
    chatId: string | undefined;
    userId: string;
    defaultPath: string | null | undefined;
  }) => void;

  dataroom_sync_database: (payload: { id: string; userId: string }) => void;
  delete_file: (payload: {
    docId: string;
    chatId: string | undefined;
    userId: string | undefined;
  }) => void;

  workflow_created: (payload: { userId: string }) => Promise<void>;

  workflow_execute: (payload: {
    workflowId: string;
    chatId?: string;
    model: Model;
  }) => void;

  workflow_plan_and_execute: ({
    userId,
    workflowId,
    prompt,
    model,
  }: {
    userId: string;
    workflowId: string;
    prompt: string | null;
    model: Model;
  }) => void;

  workflow_summarize_step: (payload: {
    workflowId: string;
    chatId?: string;
  }) => void;

  workflow_plan: (payload: {
    workflowId: string;
    prompt: string | null;
    model: Model;
  }) => Promise<void>;

  workflow_plan_save: (payload: {
    workflowId: string;
    steps: DbOrGeneratedStep[];
    strategy: string | null;
  }) => void;

  workflow_result: (payload: { workflowId: string }) => void;

  workflow_revert: (payload: {
    workflowId: string;
    stepId: string;
    messageId: string;
  }) => Promise<void>;

  workflow_deleted: (payload: { userId: string }) => Promise<void>;

  generate_book_block: ({
    chatId,
    block,
    content,
    model,
  }: {
    chatId: string;
    block: string;
    content: string;
    model: Model;
  }) => Promise<void>;
}
