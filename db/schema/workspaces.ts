import { relations, sql } from "drizzle-orm";
import {
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { nanoid } from "nanoid";
import { type Plan } from "../types";
import { agents } from "./agents";
import { docsToWorkspaces } from "./docs";
import { users } from "./users";

export const workspaceStatus = pgEnum("status", [
  "pending",
  "completed",
  "failed",
  "executing",
]);

export const workspaces = pgTable("workspaces", {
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

  plan: jsonb("plan").$type<Plan>(),

  name: text("name").notNull(),
  prompt: text("prompt"),
  status: workspaceStatus("status").default("pending"),
});

export const workspacesToAgents = pgTable(
  "workspaces_to_agents",
  {
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id),
    agentId: text("agent_id").references(() => agents.id, {
      onDelete: "set null",
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.workspaceId, t.agentId] }),
  }),
);

export const workspacesToAgentsRelations = relations(
  workspacesToAgents,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [workspacesToAgents.workspaceId],
      references: [workspaces.id],
    }),
    agent: one(agents, {
      fields: [workspacesToAgents.agentId],
      references: [agents.id],
    }),
  }),
);

export const workspacesToUsers = pgTable(
  "workspaces_to_users",
  {
    workspaceId: text("workspace_id")
      .notNull()
      .references(() => workspaces.id),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.workspaceId, t.userId] }),
  }),
);

export const workspacesToUsersRelations = relations(
  workspacesToUsers,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [workspacesToUsers.workspaceId],
      references: [workspaces.id],
    }),
    user: one(users, {
      fields: [workspacesToUsers.userId],
      references: [users.id],
    }),
  }),
);

export const workspacesRelations = relations(workspaces, ({ many }) => ({
  agents: many(workspacesToAgents),
  users: many(workspacesToUsers),
  docs: many(docsToWorkspaces),
}));
