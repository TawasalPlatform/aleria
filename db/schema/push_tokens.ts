import { relations } from "drizzle-orm";
import { index, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { users } from "./users";

export const pushTokens = pgTable(
  "push_tokens",
  {
    token: text("token").notNull(),
    deviceId: text("device_id").notNull(),
    platform: text("platform").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
  },
  (t) => {
    // Unique constraint on token, deviceId, and userId
    return {
      pushTokensUnique: unique("pushTokensUnique").on(
        t.token,
        t.deviceId,
        t.userId,
      ),
      // Index on userId for faster queries
      pushTokensUserIdIndex: index("pushTokensUserIdIndex").on(t.userId),
    };
  },
);

export const pushTokensRelations = relations(pushTokens, ({ one }) => ({
  user: one(users, {
    fields: [pushTokens.userId],
    references: [users.id],
  }),
}));
