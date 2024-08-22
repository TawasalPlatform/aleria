import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { users } from "./users";

export const books = pgTable("books", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(7)),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  prompt: text("prompt"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
});
