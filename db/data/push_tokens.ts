import { and, eq } from "drizzle-orm";
import { db, PushToken, pushTokens } from "..";

export function upsertPushToken(pushToken: PushToken) {
  return db
    .insert(pushTokens)
    .values(pushToken)
    .onConflictDoNothing({})
    .returning();
}

export function removePushToken(deviceId: string, userId: string) {
  return db
    .delete(pushTokens)
    .where(
      and(eq(pushTokens.deviceId, deviceId), eq(pushTokens.userId, userId)),
    )
    .returning();
}
