"use server";

import { signIn as _signIn, signOut as _signOut } from "@/auth";
import logger from "@/lib/logger";
import { db, getUserByEmail, users } from "@aleria/db";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { AuthError } from "next-auth";

export async function signIn(
  prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  try {
    await _signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid credentials.";
        default:
          return "Something went wrong.";
      }
    }

    logger.log("cannot signin", { error });

    throw error;
  }
}

export async function signUp(
  previousState: string | undefined,
  formData: FormData,
) {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const salt = genSaltSync(10);
  const hash = hashSync(data.password, salt);

  try {
    const user = await getUserByEmail(data.email);

    if (user) {
      return "User already exists";
    }

    await db.insert(users).values({ ...data, password: hash });
  } catch (error) {
    logger.log("cannot signup", { error });
    return "Something went wrong.";
  }
  await _signIn("credentials", formData);
}

export async function signOut() {
  await _signOut();
}
