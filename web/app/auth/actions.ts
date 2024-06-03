"use server";

import { domaintWhitelist } from "@/app/auth/whitelist";
import { signIn as _signIn, signOut as _signOut } from "@/auth";
import logger from "@/lib/logger";
import { db, getUserByEmail, users, waitlist } from "@aleria/db";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

export async function signIn(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  try {
    await _signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { status: "error", message: "Invalid credentials." };
        default:
          return { status: "error", message: "Something went wrong." };
      }
    }

    logger.log("cannot signin", { error });

    throw error;
  }
}

export async function signUp(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };
  const domain = data.email.split("@")[1];
  const user = await getUserByEmail(data.email);

  const salt = genSaltSync(10);
  const hash = hashSync(data.password, salt);

  if (user) {
    return { status: "error", message: "User already exists" };
  }

  if (!domaintWhitelist.includes(domain)) {
    redirect("/auth/waitlist");
  }

  try {
    await db.insert(users).values({ ...data, password: hash });
  } catch (error) {
    logger.log("cannot signup", { error });
    return { status: "error", message: "Something went wrong." };
  }
  await _signIn("credentials", formData);
}

export async function signOut() {
  await _signOut();
}

export async function subscribeWaitlist(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const email = formData.get("email") as string;

  try {
    const user = await getUserByEmail(email);
    const waitlisted = await db.query.waitlist.findFirst({
      where: eq(waitlist.email, email),
    });

    if (user) {
      return { status: "error", message: "User already has access" };
    }

    if (waitlisted) {
      return {
        status: "error",
        message: "User already subscribed for the waitlist",
      };
    }

    await db.insert(waitlist).values({
      email: email,
    });
    return {
      status: "success",
      message: "You have successfully subscribed for Aleria waitlist",
    };
  } catch (err) {
    logger.log("cannot subscribe for waitlist");
    return { status: "error", message: "Something went wrong." };
  }
}
