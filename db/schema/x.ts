import { WorkflowStatus } from "@aleria/db/types";
import { actionsDef, triggersDef } from "../x";

import { relations } from "drizzle-orm";
import {
  AnyPgColumn,
  integer,
  jsonb,
  pgTable,
  point,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { teams } from "./teams";

export const runs = pgTable("runs", {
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

  xflowId: text("xflow_id"),

  executeStart: timestamp("execute_start", { withTimezone: true })
    .defaultNow()
    .notNull(),
  executeEnd: timestamp("execute_end", { withTimezone: true })
    .defaultNow()
    .notNull(),

  name: text("name"),
  report: text("report"),
  status: text("status").$type<WorkflowStatus>().default("pending"),
});

export const nodes = pgTable("nodes", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(10)),
  type: text("type")
    .$type<keyof typeof actionsDef | keyof typeof triggersDef>()
    .notNull(),
  position: point("position", { mode: "xy" }).notNull(),
  data: jsonb("data"),
  parentId: text("parent_node_id").references((): AnyPgColumn => nodes.id, {
    onDelete: "set null",
  }),

  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  teamId: text("team_id")
    .notNull()
    .references(() => teams.id),
  version: integer("version").notNull().default(1),
});

export const edges = pgTable("edges", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(10)),
  source: text("source_node_id")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  target: text("target_node_id")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 255 }),
  data: jsonb("data"),

  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  version: integer("version").notNull().default(1),
});

export const nodesRelations = relations(nodes, ({ one }) => ({
  source: one(edges, {
    fields: [nodes.id],
    references: [edges.source],
  }),
  target: one(edges, {
    fields: [nodes.id],
    references: [edges.target],
  }),
}));
