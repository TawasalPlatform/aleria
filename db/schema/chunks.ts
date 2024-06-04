import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const chunks = pgTable("chunks", {
  id: serial("id").primaryKey(),
  timestamp: timestamp("timestamp", {
    withTimezone: true,
  }).defaultNow(),
  agentId: text("agent_id").notNull(),
  content: text("content").notNull(),
  start: text("start"),
  end: text("end"),
});
