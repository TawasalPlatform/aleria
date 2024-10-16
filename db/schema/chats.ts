import { relations, sql } from "drizzle-orm";
import {
  boolean,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

import { chunks } from "./chunks";
import { docsToChats } from "./docs";
import { messages } from "./messages";
import { users, usersToChats } from "./users";

export const chatKind = pgEnum("chat_kind", [
  "dataroom",
  "meeting",
  "workspace",
  "notes",
  "books",
]);

export const chats = pgTable("chats", {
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
  kind: chatKind("chat_kind"),
  isPinned: boolean("is_pinned").default(false),
  inviteToken: text("invite_token"),

  userId: uuid("user_id"),
});

export const chatsRelations = relations(chats, ({ many, one }) => ({
  docsToChats: many(docsToChats),
  usersToChats: many(usersToChats),
  messages: many(messages),
  users: one(users),
  chunks: many(chunks),
}));
