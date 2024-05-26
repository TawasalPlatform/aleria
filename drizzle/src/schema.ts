import { relations, sql } from "drizzle-orm";
import {
  AnyPgColumn,
  boolean,
  index,
  json,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { vector } from "pgvector/drizzle-orm";

export const keyStatus = pgEnum("key_status", [
  "default",
  "valid",
  "invalid",
  "expired",
]);
export const keyType = pgEnum("key_type", [
  "aead-ietf",
  "aead-det",
  "hmacsha512",
  "hmacsha256",
  "auth",
  "shorthash",
  "generichash",
  "kdf",
  "secretbox",
  "secretstream",
  "stream_xchacha20",
]);
export const factorType = pgEnum("factor_type", ["totp", "webauthn"]);
export const factorStatus = pgEnum("factor_status", ["unverified", "verified"]);
export const aalLevel = pgEnum("aal_level", ["aal1", "aal2", "aal3"]);
export const codeChallengeMethod = pgEnum("code_challenge_method", [
  "s256",
  "plain",
]);
export const equalityOp = pgEnum("equality_op", [
  "eq",
  "neq",
  "lt",
  "lte",
  "gt",
  "gte",
  "in",
]);
export const action = pgEnum("action", [
  "INSERT",
  "UPDATE",
  "DELETE",
  "TRUNCATE",
  "ERROR",
]);

const defaultActionsPrompt =
  "Access API tools at https://api.aleria.cloud. Use get_with_params() or post_with_params() as needed.  - Science, math, or chemistry queries: `{function_name:\"get_with_params\",params:{url:''https://www.wolframalpha.com/api/v1/llm-api'',input:\"query\",appid:''22R4K9-5GEWPAY7AL''}}` - Email requests in markdown: `{function_name:\"post_with_params\",params:{url:''https://api.aleria.cloud/send_email'',to_email:\"recipient\",subject:\"subject\",body_markdown:\"content\"}}` - Image generation: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/generate_image_long'',prompt:\"prompt\"}}` - Online search: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/search'',query:\"search_query\"}}` - Video generation: `{function_name:\"get_with_params\",params:{url:''https://api.aleria.cloud/generate_video'',prompt:\"prompt\"}}`  Current date is March 2024.";

export const users = pgTable("users", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey()
    .notNull(),
  email: varchar("email", { length: 64 }).notNull().unique(),
  password: varchar("password", { length: 64 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const agents = pgTable(
  "agents",
  {
    id: text("id").primaryKey().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    name: text("name"),
    description: text("description"),
    instructions: text("instructions"),
    user: text("user"),
    actionsPrompt: text("actions_prompt")
      .default(defaultActionsPrompt)
      .notNull(),
  },
  (table) => {
    return {
      idCreatedAtIdx: index("agents_id_created_at_idx").on(
        table.id,
        table.createdAt,
      ),
    };
  },
);

export const agentsSettings = pgTable("agents_settings", {
  agentId: text("id")
    .notNull()
    .references(() => agents.id, {
      onDelete: "set null",
    }),
  voiceEnabled: boolean("voice_enabled").default(true),
});

export const settingsRelations = relations(agentsSettings, ({ one }) => ({
  agent: one(agents, {
    fields: [agentsSettings.agentId],
    references: [agents.id],
  }),
}));

export const agentsRelations = relations(agents, ({ many, one }) => ({
  docsToAgents: many(docsToAgents),
  messages: many(messages),
  settings: one(agentsSettings),
  agentsWidgets: one(agentsWidgets, {
    fields: [agents.id],
    references: [agentsWidgets.agentId],
  }),
}));

export const messages = pgTable("messages", {
  id: text("id").primaryKey().notNull(),
  agentId: text("agent_id"),
  role: text("role"),
  content: text("content"),
  timestamp: timestamp("timestamp", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  agent: one(agents, {
    fields: [messages.agentId],
    references: [agents.id],
  }),
}));

export const docKind = pgEnum("kind", ["file", "folder", "chunk"]);

export const docs = pgTable("docs", {
  id: text("id").primaryKey().notNull(),
  kind: docKind("kind"),
  description: text("description"),
  md5: text("md5"),
  runId: text("runId"),
  parentDocId: text("parent_doc_id").references((): AnyPgColumn => docs.id, {
    onDelete: "set null",
  }),
  summary: text("summary"),
  rawData: text("raw_data"),
  filePath: text("file_path").notNull(),
  embedding: vector("embedding", { dimensions: 1024 }),
});

export const docsRelations = relations(docs, ({ many }) => ({
  docsToAgents: many(docsToAgents),
}));

export const docsToAgents = pgTable(
  "docs_to_agents",
  {
    docId: text("doc_id")
      .notNull()
      .references(() => docs.id),
    agentId: text("agent_id").references(() => agents.id, {
      onDelete: "set null",
    }),
    isActive: boolean("is_active").default(false),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.docId, t.agentId] }),
  }),
);

export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp", {
    withTimezone: true,
    mode: "string",
  }).notNull(),
  message: text("message"),
  domain: text("domain"),
  extra: json("extra"),
});

export const agentsWidgets = pgTable("agents_widgets", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  content: text("content").notNull(),
  agentId: text("agent_id").notNull(),
});

export const agentsWidgetsRelations = relations(agentsWidgets, ({ one }) => ({
  agentsWidgets: one(agents, {
    fields: [agentsWidgets.agentId],
    references: [agents.id],
  }),
}));
