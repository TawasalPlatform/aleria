import { eq } from "drizzle-orm";
import { db, users } from "..";

export function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}
