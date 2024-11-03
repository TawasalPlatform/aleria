import { relations } from "drizzle-orm";
import { pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import { users } from "./users";

export const emailIntegrations = pgTable(
  "email_integrations",
  {
    id: text("id")
      .notNull()
      .primaryKey()
      .$defaultFn(() => nanoid()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    token: text("token").notNull(), // it must be credentials cyka
    service: text("service"),
    email: text("email").notNull(),
  },
  (table) => ({
    userIdEmail: unique().on(table.userId, table.email),
  }),
);

export const emailIntegrationsRelations = relations(
  emailIntegrations,
  ({ one }) => ({
    user: one(users, {
      fields: [emailIntegrations.userId],
      references: [users.id],
    }),
  }),
);
