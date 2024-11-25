"use server";

import { db, subscriptions } from "@aleria/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function subscribeTeam(teamId: string, subscriptionId: string) {
  const [subscription] = await db
    .update(subscriptions)
    .set({ teamId })
    .where(eq(subscriptions.id, subscriptionId))
    .returning();

  redirect(`/e&/${subscription.id}/success`);
}
