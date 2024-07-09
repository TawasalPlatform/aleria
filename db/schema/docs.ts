import { relations, sql } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { vector } from "pgvector/drizzle-orm";

import { nanoid } from "nanoid";

import { agents } from "./agents";
import { users } from "./users";
import { workspaces } from "./workspaces";

export const docKind = pgEnum("kind", ["file", "folder", "chunk", "url"]);

export const docs = pgTable("docs", {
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
  kind: docKind("kind"),
  etag: text("etag"),
  versionId: text("version_id"),
  runId: text("runId"),
  summary: text("summary"),
  rawData: text("raw_data"),
  filePath: text("file_path").notNull(),
  embedding: vector("embedding", { dimensions: 1024 }),

  userId: uuid("user_id"),
  parentDocId: text("parent_doc_id").references((): AnyPgColumn => docs.id, {
    onDelete: "set null",
  }),
});

export const docsRelations = relations(docs, ({ many, one }) => ({
  docsToAgents: many(docsToAgents),
  docsToWorkspaces: many(docsToWorkspaces),
  users: one(users, {
    fields: [docs.userId],
    references: [users.id],
  }),
}));

export const docsToAgents = pgTable(
  "docs_to_agents",
  {
    docId: text("doc_id")
      .notNull()
      .references(() => docs.id),
    agentId: text("agent_id").references(() => agents.id, {
      onDelete: "set null",
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.docId, t.agentId] }),
  }),
);

export const docsToWorkspaces = pgTable(
  "docs_to_workspaces",
  {
    docId: text("doc_id")
      .notNull()
      .references(() => docs.id),
    workspaceId: text("workspace_id").references(() => workspaces.id, {
      onDelete: "set null",
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.docId, t.workspaceId] }),
  }),
);

export const docsToWorkspacesRelations = relations(
  docsToWorkspaces,
  ({ one }) => ({
    workspace: one(workspaces, {
      fields: [docsToWorkspaces.workspaceId],
      references: [workspaces.id],
    }),
    doc: one(docs, {
      fields: [docsToWorkspaces.docId],
      references: [docs.id],
    }),
  }),
);
