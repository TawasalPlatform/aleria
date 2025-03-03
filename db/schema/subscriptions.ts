import { relations, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

import { teams } from "./teams";

import { nanoid } from "nanoid";
import { Plan } from "../types";

export const subscriptions = pgTable("subscriptions", {
  id: text("id")
    .primaryKey()
    .notNull()
    .$defaultFn(() => nanoid(30)),
  planId: text("plan").notNull().$type<Plan>(),
  email: varchar("email", { length: 255 }).notNull(),

  quantity: integer("quantity").notNull().default(1),

  teamId: text("team_id")
    .unique()
    .references(() => teams.id, {
      onDelete: "cascade",
    }),

  suspended: boolean("suspended").default(false),
  canceled: boolean("canceled").default(false),
  cancelReason: text("cancel_reason").$type<"cease" | "cancel">(),
  source: text("source").$type<"e&" | "own">(),
  upgradeRequested: boolean("upgrade_requested").default(false),

  emailsSentCount: integer("emails_sent_counter").default(0),
  emailBounced: boolean("email_bounced").default(false),

  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull()
    .$onUpdate(() => sql`CURRENT_TIMESTAMP`),
});

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  team: one(teams, {
    fields: [subscriptions.teamId],
    references: [teams.id],
  }),
}));
