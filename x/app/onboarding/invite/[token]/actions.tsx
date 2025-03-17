"use server";

import { signIn } from "@/app/auth/actions";
import { db, users, usersToRoles, usersToTeams } from "@aleria/db";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";

export async function join(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const email = (formData.get("email") as string).toLowerCase();
  const password = formData.get("password") as string;

  const salt = genSaltSync(10);
  const hash = hashSync(password, salt);

  await db.transaction(async (tx) => {
    const [user] = await tx
      .update(users)
      .set({ password: hash })
      .where(eq(users.email, email))
      .returning();

    await tx
      .update(usersToTeams)
      .set({
        userId: user.id,
        active: true,
      })
      .where(eq(usersToTeams.userId, user.id));

    await tx
      .insert(usersToRoles)
      .values([
        {
          userId: user.id,
          role: "whitelisted",
        },
      ])
      .onConflictDoNothing();
  });

  await signIn(
    {
      status: "",
      message: "",
    },
    formData,
  );
}
