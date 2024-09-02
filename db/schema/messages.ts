import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { chats } from "./chats";
import { users } from "./users";

export const messages = pgTable("messages", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  timestamp: timestamp("timestamp", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),

  role: text("role").notNull(),
  content: text("content"),

  chatId: text("chat_id"),
  teamId: text("team_id"),
  userId: uuid("user_id"),
  forwarded_from: text("forwarded_from"),
});

export const messagesRelations = relations(messages, ({ one }) => ({
  chat: one(chats, {
    fields: [messages.chatId],
    references: [chats.id],
  }),
  user: one(users, {
    fields: [messages.userId],
    references: [users.id],
  }),
}));
