import { relations } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { vector } from "pgvector/drizzle-orm";
import { agents } from "./agents";
import { users } from "./users";

export const docKind = pgEnum("kind", ["file", "folder", "chunk"]);

export const docs = pgTable("docs", {
  id: text("id").primaryKey().notNull(),
  name: text("name"),
  kind: docKind("kind"),
  etag: text("etag"),
  versionId: text("version_id"),
  runId: text("runId"),
  userId: uuid("user_id"),
  parentDocId: text("parent_doc_id").references((): AnyPgColumn => docs.id, {
    onDelete: "set null",
  }),
  summary: text("summary"),
  rawData: text("raw_data"),
  filePath: text("file_path").notNull(),
  embedding: vector("embedding", { dimensions: 1024 }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const docsRelations = relations(docs, ({ many, one }) => ({
  docsToAgents: many(docsToAgents),
  users: one(users, {
    fields: [docs.userId],
    references: [users.id],
  }),
}));

export const docsToAgents = pgTable(
  "docs_to_agents",
  {
    docId: text("doc_id")
      .notNull()
      .references(() => docs.id),
    agentId: text("agent_id")
      .notNull()
      .references(() => agents.id, {
        onDelete: "set null",
      }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.docId, t.agentId] }),
  }),
);
