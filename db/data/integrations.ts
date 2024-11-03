import { and, eq } from "drizzle-orm";
import { db, emailIntegrations } from "..";

export async function getGmailsByUserId(userId: string) {
  return await db
    .select()
    .from(emailIntegrations)
    .where(
      and(
        eq(emailIntegrations.service, "gmail"),
        eq(emailIntegrations.userId, userId),
      ),
    );
}
