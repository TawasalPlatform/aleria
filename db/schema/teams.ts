import { relations, sql } from "drizzle-orm";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";

import { subscriptions } from "./subscriptions";
import { users, usersToTeams } from "./users";

export const teams = pgTable("teams", {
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

  subscriptionsId: text("subscriptions_id"),
  inviteToken: text("invite_token").$defaultFn(() => nanoid(16)),

  name: text("name"),
  ownerId: uuid("ownerId")
    .notNull()
    .references(() => users.id, {
      onDelete: "cascade",
    }),
});

export const teamsRelations = relations(teams, ({ many, one }) => ({
  users: many(usersToTeams),
  subscription: one(subscriptions, {
    fields: [teams.subscriptionsId],
    references: [subscriptions.id],
  }),
}));
