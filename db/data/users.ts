import { eq } from "drizzle-orm";
import { db, users, UserSettings, userSettings, usersToRoles } from "..";

export function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export function getUserById(id: string) {
  return db.query.users.findFirst({
    where: eq(users.id, id),
    columns: { createdAt: true, email: true, id: true, updatedAt: true },
  });
}

export function getUserSettings(id?: string) {
  if (id) {
    return db.query.userSettings.findFirst({
      where: eq(userSettings.userId, id),
    });
  }
  return null;
}

export function getUserRoles(userId: string) {
  return db.query.usersToRoles.findMany({
    where: eq(usersToRoles.userId, userId),
  });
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
