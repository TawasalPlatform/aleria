import { relations } from "drizzle-orm";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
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
  archived: boolean("archived").notNull().default(false),

  model: text("model"),

  chatId: text("chat_id"),
  teamId: text("team_id"),
  userId: uuid("user_id"),
  forwardedFromChatId: text("forwarded_from_chat_id"),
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
