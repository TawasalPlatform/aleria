import { relations, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { nanoid } from "nanoid";
import { WorkspaceStatus, type GeneratedStep } from "../types";
import { chats } from "./chats";
import { users } from "./users";

export const workspaces = pgTable("workspaces", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(7)),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),

  executeStart: timestamp("execute_start", { withTimezone: true })
    .defaultNow()
    .notNull(),
  executeEnd: timestamp("execute_end", { withTimezone: true })
    .defaultNow()
    .notNull(),

  name: text("name").notNull(),
  prompt: text("prompt"),
  result: text("result"),
  tldr: text("tldr"),
  status: text("status").$type<WorkspaceStatus>().default("pending"),

  strategyId: text("strategy_id"),
  public: boolean("public").default(false),
  chatId: text("chat_id"),
});

export const steps = pgTable("steps", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid()),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),

  name: text("name").notNull(),
  details: text("details").notNull(),
  completed: boolean("completed").notNull().default(false),
  order: integer("order").notNull(),

  workspaceId: text("workspace_id")
    .notNull()
    .references(() => workspaces.id),
});

export const stepsRelations = relations(steps, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [steps.workspaceId],
    references: [workspaces.id],
  }),
}));

export const workspacesRelations = relations(workspaces, ({ many, one }) => ({
  steps: many(steps),
  chat: one(chats, {
    fields: [workspaces.chatId],
    references: [chats.id],
  }),
}));

export const workspaceStrategies = pgTable("strategies", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(12)),

  userId: uuid("user_id").references(() => users.id),
  // save it in json, not like reference because workspace can be deleted
  steps: jsonb("plan").notNull().$type<GeneratedStep[]>(),
  name: text("name").notNull(),
  prompt: text("prompt").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),
  isPinned: boolean("is_pinned").default(false),
});
