import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { chats } from "./chats";
import { users } from "./users";

export const embeddings = pgTable("embeddings", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  embedding: jsonb("embedding").$type<number[]>().notNull(),
});

export const messagesToEmbeddings = pgTable(
  "messages_to_embeddings",
  {
    messageId: text("message_id")
      .notNull()
      .references(() => messages.id),
    embeddingId: text("embedding_id")
      .notNull()
      .references(() => embeddings.id),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.messageId, t.embeddingId] }),
  }),
);

export const messages = pgTable("messages", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  timestamp: timestamp("timestamp", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  streamEndedAt: timestamp("stream_ended_at", { withTimezone: true }),

  role: text("role").notNull(),
  content: text("content"),
  archived: boolean("archived").notNull().default(false),

  model: text("model"),

  retries: integer("retries").default(0),
  chatId: text("chat_id"),
  teamId: text("team_id"),
  userId: uuid("user_id"),
  forwardedFromChatId: text("forwarded_from_chat_id"),
});

export const messagesRelations = relations(messages, ({ one, many }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id],
  }),
  user: one(users, {
    fields: [messages.userId],
    references: [users.id],
  }),
  embeddings: many(messagesToEmbeddings),
}));

export const messagesToEmbeddingsRelations = relations(
  messagesToEmbeddings,
  ({ one }) => ({
    message: one(messages, {
      fields: [messagesToEmbeddings.messageId],
      references: [messages.id],
    }),
    embedding: one(embeddings, {
      fields: [messagesToEmbeddings.embeddingId],
      references: [embeddings.id],
    }),
  }),
);

export const embeddingsRelations = relations(embeddings, ({ many }) => ({
  messages: many(messagesToEmbeddings),
}));
