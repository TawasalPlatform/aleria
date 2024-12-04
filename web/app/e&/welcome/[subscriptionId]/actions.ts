"use server";

import { sendReport } from "@/app/auth/actions";
import { signIn as _signIn } from "@/auth";
import logger from "@/lib/logger";
import { db, getUserByEmail, userRoles, users, usersToRoles } from "@aleria/db";
import { genSaltSync, hashSync } from "bcrypt-ts";

import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect";

export async function etisalatAuth(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  try {
    const email = (formData.get("email") as string).toLowerCase();
    const password = formData.get("password") as string;
    const subscriptionId = formData.get("subscriptionId") as string;

    const user = await getUserByEmail(email);

    if (!user) {
      const salt = genSaltSync(10);
      const hash = hashSync(password, salt);

      await db
        .insert(userRoles)
        .values([{ role: "whitelisted" }, { role: "etisalat" }])
        .onConflictDoNothing({ target: userRoles.role });

      const [user] = await db
        .insert(users)
        .values({ email, password: hash })
        .returning();

      await db.insert(usersToRoles).values([
        {
          userId: user.id,
          role: "whitelisted",
        },
        {
          userId: user.id,
          role: "etisalat",
        },
      ]);

      await sendReport(`✅🔴 e& sign up: ${email}`, user);
    }

    await _signIn("credentials", {
      redirectTo: `/e&/${subscriptionId}`,
      email,
      password,
    });
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    logger.log("cannot signin", { type: typeof error, error });
    if (error instanceof AuthError) {
      switch (error.cause?.code) {
        case 401:
          return { status: "error", message: "invalid credentials" };
        case 403:
          return { status: "error", message: "you are in waitlist queue" };
        case 404:
          return { status: "error", message: "user not found" };
        default:
          return { status: "error", message: "unknown error, investigating" };
      }
    }

    throw error;
  }
}
