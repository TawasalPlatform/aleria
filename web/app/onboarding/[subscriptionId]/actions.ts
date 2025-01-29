"use server";

import { db, subscriptions, teams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function subscribeTeam(teamId: string, subscriptionId: string) {
  const [subscription] = await db
    .update(subscriptions)
    .set({ teamId })
    .where(eq(subscriptions.id, subscriptionId))
    .returning();

  await db
    .update(teams)
    .set({ subscriptionsId: subscriptionId })
    .where(eq(teams.id, teamId));

  redirect(`/onboarding/${subscription.id}/success`);
}
