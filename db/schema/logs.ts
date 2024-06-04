import { json, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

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
