"use server";

import { sendReport } from "@/app/(main)/(internal)/manage/[email]/actions";
import { getMe } from "@/app/actions";
import { db, subscriptions, teams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function subscribeTeam(teamId: string, subscriptionId: string) {
  const [subscription] = await db
    .update(subscriptions)
    .set({ teamId })
    .where(eq(subscriptions.id, subscriptionId))
    .returning();
  const user = await getMe();

  const [team] = await db
    .update(teams)
    .set({ subscriptionsId: subscriptionId })
    .where(eq(teams.id, teamId))
    .returning({ name: teams.name });

  await sendReport(
    `✅🔴 ${subscription.planId} subscription activated by ${subscription.email} for ${team?.name} team with ${subscription.quantity} members`,
    user.email,
  );

  redirect(`/teams/${teamId}?skippable=true`);
}
