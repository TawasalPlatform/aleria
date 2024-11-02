import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

export const chunks = pgTable("chunks", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  timestamp: timestamp("timestamp", {
    withTimezone: true,
  }).defaultNow(),

  content: text("content").notNull(),
  start: text("start"),
  end: text("end"),

  chatId: text("chat_id").notNull(),
});
