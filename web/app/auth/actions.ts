"use server";

import { domainWhitelist } from "@/app/auth/whitelist";
import { signIn as _signIn, signOut as _signOut } from "@/auth";
import logger from "@/lib/logger";
import { db, getUserByEmail, userRoles, users, usersToRoles } from "@aleria/db";
import { genSaltSync, hashSync } from "bcrypt-ts";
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
      //@ts-expect-error error type
      switch (error.code) {
        case "Invalid credentials":
          return { status: "error", message: "Invalid credentials." };
        case "No access":
          return { status: "error", message: "You are in waitlist queue." };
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
    email: (formData.get("email") as string).toLowerCase(),
    password: formData.get("password") as string,
  };
  const domain = data.email.split("@")[1];
  const user = await getUserByEmail(data.email);

  const salt = genSaltSync(10);
  const hash = hashSync(data.password, salt);

  if (user) {
    return { status: "error", message: "User already exists" };
  }

  if (!domainWhitelist.includes(domain)) {
    await db.insert(users).values({ ...data, password: hash });

    await sendReport(`❓ New waitlist request: ${data.email}`);
    redirect("/auth/waitlist");
  }

  try {
    await db
      .insert(userRoles)
      .values({ role: "whitelisted" })
      .onConflictDoNothing({ target: userRoles.role });

    const [{ id: userId }] = await db
      .insert(users)
      .values({ ...data, password: hash })
      .returning({ id: users.id });

    await db.insert(usersToRoles).values({
      userId,
      role: "whitelisted",
    });
    await sendReport(`✅ Whitelisted sign up: ${data.email}`);
  } catch (error) {
    logger.log("cannot signup", { error });
    return { status: "error", message: "Something went wrong." };
  }
  await _signIn("credentials", formData);
}

export async function signOut() {
  await _signOut({ redirectTo: "/auth/sign-in" });
}

export async function sendReport(message: string) {
  const formData = new FormData();
  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-63758");
  formData.append("text", message);
  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_BOT_KEY}/sendMessage`,
      {
        headers: { accept: "application/json" },
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      console.log(await response.text());
    }
  } catch (err) {
    logger.log(`error sending report to tawasal bot: ${err}`);
  }
}
