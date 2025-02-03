import { db, PushToken, pushTokens } from "..";

export function upsertPushToken(pushToken: PushToken) {
  return db
    .insert(pushTokens)
    .values(pushToken)
    .onConflictDoNothing({})
    .returning();
}
