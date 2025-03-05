import { eq, sql } from "drizzle-orm";
import {
  db,
  limits,
  nanoid,
  Plan,
  subscriptions,
  users,
  UserSettings,
  userSettings,
  usersToRoles,
  usersToTeams,
} from "..";

export function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export function getUserById(id?: string | null) {
  if (id) {
    return db.query.users.findFirst({
      where: eq(users.id, id),
      columns: {
        createdAt: true,
        email: true,
        id: true,
        name: true,
        updatedAt: true,
      },
    });
  }
}

export async function getUserSettings(id?: string) {
  if (id) {
    try {
      const settings = await db.query.userSettings.findFirst({
        where: eq(userSettings.userId, id),
      });
      return settings;
    } catch (error) {
      console.error("Error fetching user settings:", error);
      return null;
    }
  }
}

export async function getUserSubscription(id?: string) {
  if (id) {
    const userSubs = (
      await db
        .select({ subscription: subscriptions })
        .from(usersToTeams)
        .leftJoin(subscriptions, eq(subscriptions.teamId, usersToTeams.teamId))
        .where(eq(usersToTeams.userId, id))
    )
      .map(({ subscription }) => subscription)
      .filter((subscription) => subscription !== null);

    //get most powerfull sub
    const sortedSubscriptions = userSubs.sort((a, b) => {
      const planOrder = Object.keys(limits);
      //@ts-ignore idk why
      return planOrder.indexOf(b.planId) - planOrder.indexOf(a.planId);
    });
    return sortedSubscriptions.length > 0 ? sortedSubscriptions[0] : null;
  }
}

export async function initUserSettings(id?: string) {
  if (id) {
    const [settings] = await db
      .insert(userSettings)
      .values({ userId: id })
      .onConflictDoNothing()
      .returning();
    return settings;
  }
  return null;
}

export async function updateMessagesLimit(id?: string) {
  if (id) {
    const [updatedSettings] = await db
      .update(userSettings)
      .set({ messagesUsed: sql`${userSettings.messagesUsed} + 1` })
      .where(eq(userSettings.userId, id))
      .returning();
    return updatedSettings;
  }
}

export async function getUserPlan(id?: string): Promise<Plan | null> {
  if (id) {
    const plans = await db
      .select({ plan: subscriptions.planId })
      .from(usersToTeams)
      .innerJoin(subscriptions, eq(subscriptions.teamId, usersToTeams.teamId))
      .where(eq(usersToTeams.userId, id));

    //get most powerfull plan
    const sortedPlans = plans.sort((a, b) => {
      const planOrder = Object.keys(limits);
      return planOrder.indexOf(b.plan) - planOrder.indexOf(a.plan);
    });

    return sortedPlans.length > 0 ? sortedPlans[0].plan : null;
  }

  return null;
}

export async function getLiteUsers() {
  return await db
    .select({ id: usersToTeams.userId })
    .from(usersToTeams)
    .rightJoin(subscriptions, eq(subscriptions.teamId, usersToTeams.teamId))
    .where(eq(subscriptions.planId, "lite"));
}

export async function getProUsers() {
  return await db
    .select({ id: usersToTeams.userId })
    .from(usersToTeams)
    .rightJoin(subscriptions, eq(subscriptions.teamId, usersToTeams.teamId))
    .where(eq(subscriptions.planId, "pro"));
}

export function getUserRoles(userId: string) {
  return db.query.usersToRoles.findMany({
    where: eq(usersToRoles.userId, userId),
  });
}

export function getRoleList() {
  return db.query.userRoles.findMany();
}

export async function updateUserSettings(
  settings: Partial<UserSettings>,
  userId: string,
) {
  const [updatedSettings] = await db
    .insert(userSettings)
    .values({
      userId: userId,
      ...settings,
    })
    .onConflictDoUpdate({
      target: userSettings.userId,
      targetWhere: eq(userSettings.userId, userId),
      set: {
        ...settings,
      },
    })
    .returning();

  return updatedSettings;
}

export async function deleteAccount(userID: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userID),
  });
  if (user?.password === "deleted") {
    return;
  }
  await db
    .update(users)
    .set({ email: `deleted-${nanoid(7)}-${user?.email}`, password: "deleted" })
    .where(eq(users.id, userID));
}

export async function updateUserPassword(hash: string, userId: string) {
  await db.update(users).set({ password: hash }).where(eq(users.id, userId));
}
