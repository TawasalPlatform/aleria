import { messages } from "@/schema/messages";
import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { agents } from "./agents";
import { docs } from "./docs";
import { workspacesToAgents } from "./workspaces";

export const users = pgTable("users", {
  id: uuid("id")
    .default(sql`gen_random_uuid()`)
    .primaryKey()
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  email: varchar("email", { length: 64 }).notNull().unique(),
  password: varchar("password", { length: 64 }).notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  usersToAgents: many(usersToAgents),
  workspacesToAgents: many(workspacesToAgents),
  docs: many(docs),
  roles: many(usersToRoles),
  messages: many(messages),
}));

export const usersToAgents = pgTable(
  "users_to_agents",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    agentId: text("agent_id").references(() => agents.id, {
      onDelete: "set null",
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.agentId] }),
  }),
);

export const usersToAgentsRelations = relations(usersToAgents, ({ one }) => ({
  agent: one(agents, {
    fields: [usersToAgents.agentId],
    references: [agents.id],
  }),
  user: one(users, {
    fields: [usersToAgents.userId],
    references: [users.id],
  }),
}));

export const userRoles = pgTable("user_roles", {
  role: varchar("role", { length: 64 }).primaryKey().notNull(),
});

export const rolesRelations = relations(userRoles, ({ many }) => ({
  users: many(usersToRoles),
}));

export const usersToRoles = pgTable(
  "users_to_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    role: varchar("role", { length: 64 })
      .notNull()
      .references(() => userRoles.role),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.role] }),
  }),
);

export const usersToRolesRelations = relations(usersToRoles, ({ one }) => ({
  user: one(users, {
    fields: [usersToRoles.userId],
    references: [users.id],
  }),
  role: one(userRoles, {
    fields: [usersToRoles.role],
    references: [userRoles.role],
  }),
}));
