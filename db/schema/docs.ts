import { relations, sql } from "drizzle-orm";
import {
  boolean,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { vector } from "pgvector/drizzle-orm";

import { nanoid } from "nanoid";

import { chats } from "./chats";
import { users } from "./users";

export const docKind = pgEnum("kind", [
  "file",
  "folder",
  "chunk",
  "url",
  "sqltable",
  "sqlconnection",
]);

export const docs = pgTable("docs", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(7)),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  name: text("name"),
  kind: docKind("kind"),
  etag: text("etag"),
  versionId: text("version_id"),
  runId: text("run_id"),
  summary: text("summary"),
  rawData: text("raw_data"),
  filePath: text("path").notNull().unique(),
  link: text("minio_path"),
  embedding: vector("embedding", { dimensions: 1024 }),
  archived: boolean("archived").notNull().default(false),

  userId: uuid("user_id"),
  parentDocId: text("parent_doc_id").references((): AnyPgColumn => docs.id, {
    onDelete: "set null",
  }),
});

export const docsRelations = relations(docs, ({ many, one }) => ({
  docsToChats: many(docsToChats),
  users: one(users, {
    fields: [docs.userId],
    references: [users.id],
  }),
}));

export const docsToChats = pgTable(
  "docs_to_chats",
  {
    docId: text("doc_id")
      .notNull()
      .references(() => docs.id),
    chatId: text("chat_id")
      .notNull()
      .references(() => chats.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.docId, t.chatId] }),
  }),
);
