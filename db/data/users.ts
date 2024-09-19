import { eq } from "drizzle-orm";
import { db, users, userSettings, usersToRoles } from "..";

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
