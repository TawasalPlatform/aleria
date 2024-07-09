import { relations, sql } from "drizzle-orm";
import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

import { docsToAgents } from "./docs";
import { messages } from "./messages";
import { users, usersToAgents } from "./users";
import { workspacesToAgents } from "./workspaces";

export const agents = pgTable("agents", {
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
  description: text("description"),
  instructions: text("instructions"),

  userId: uuid("user_id"),
});

export const agentsSettings = pgTable("agents_settings", {
  agentId: text("id")
    .notNull()
    .references(() => agents.id, {
      onDelete: "set null",
    }),
  voiceEnabled: boolean("voice_enabled").default(true),
});

export const settingsRelations = relations(agentsSettings, ({ one }) => ({
  agent: one(agents, {
    fields: [agentsSettings.agentId],
    references: [agents.id],
  }),
}));

export const agentsRelations = relations(agents, ({ many, one }) => ({
  docsToAgents: many(docsToAgents),
  usersToAgents: many(usersToAgents),
  workspacesToAgents: many(workspacesToAgents),
  messages: many(messages),
  settings: one(agentsSettings),
  users: one(users),
}));
