import { eq } from "drizzle-orm";
import { db, users, usersToRoles } from "..";

export function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export function getUserRole(userId: string) {
  try {
    return db.query.usersToRoles.findMany({
      where: eq(usersToRoles.userId, userId),
    });
  } catch (err) {
    throw err;
  }
}
