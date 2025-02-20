import { and, eq, inArray } from "drizzle-orm";
import {
  db,
  getTeamBySub,
  getTeamMembers,
  getUserByEmail,
  subscriptions,
  usersToRoles,
} from "..";

export async function addSubscription(
  email: string,
  plan: string,
  quantity: number,
  source?: "e&" | "own",
) {
  return await db
    .insert(subscriptions)
    .values({
      planId: plan as any,
      quantity,
      email,
      source,
    })
    .returning();
}

export async function getSubByOwner(email?: string) {
  if (email) {
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.email, email));
    return sub;
  }
}

export async function deactivateMembers(subscriptionId: string) {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, subscriptionId));
  const team = await getTeamBySub(subscriptionId);
  const teamMembers = await getTeamMembers(team?.id);

  // case if subscription is not activated for team yet but already revoked
  const owner = await getUserByEmail(subscription.email);
  if (owner) {
    await db.delete(usersToRoles).where(eq(usersToRoles.userId, owner.id));
  }

  if (teamMembers) {
    await db
      .delete(usersToRoles)
      .where(
        and(
          eq(usersToRoles.role, "whitelisted"),
          inArray(usersToRoles.userId, teamMembers),
        ),
      );
  }
}

export async function reactivateMembers(subscriptionId: string) {
  const team = await getTeamBySub(subscriptionId);
  const teamMembers = await getTeamMembers(team?.id);

  if (teamMembers) {
    teamMembers.map(async (member) => {
      await db
        .insert(usersToRoles)
        .values({ userId: member, role: "whitelisted" })
        .onConflictDoNothing();
    });
  }
}

export async function getSubscription(subscriptionId: string) {
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, subscriptionId));
  return subscription;
}

export async function updateSentEmailsCount(
  subscriptionId: string,
  count: number,
) {
  await db
    .update(subscriptions)
    .set({ emailsSentCount: count })
    .where(eq(subscriptions.id, subscriptionId));
}
