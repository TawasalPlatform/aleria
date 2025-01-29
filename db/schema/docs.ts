import { relations, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { vector } from "pgvector/drizzle-orm";
import { DocKind } from "../types";
import { chats } from "./chats";
import { users } from "./users";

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
  kind: text("kind").$type<DocKind>(),
  etag: text("etag"),
  versionId: text("version_id"),
  runId: text("run_id"),
  summary: text("summary"),
  rawData: text("raw_data"),
  filePath: text("path").notNull().unique(),
  link: text("minio_path"),
  embedding: vector("embedding", { dimensions: 1024 }),
  archived: boolean("archived").notNull().default(false),
  size: integer("size"),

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
  attachment: one(docs, {
    fields: [docs.id],
    references: [docs.parentDocId],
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

export const docsToChatsRelations = relations(docsToChats, ({ one }) => ({
  doc: one(docs, {
    fields: [docsToChats.docId],
    references: [docs.id],
  }),
  chat: one(chats, {
    fields: [docsToChats.chatId],
    references: [chats.id],
  }),
}));
