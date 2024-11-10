"use server";

import { getMe } from "@/app/actions";
import { domainWhitelist } from "@/app/auth/whitelist";
import { signIn as _signIn, signOut as _signOut } from "@/auth";
import logger from "@/lib/logger";
import {
  db,
  getDomains,
  getUserByEmail,
  User,
  userRoles,
  users,
  usersToRoles,
} from "@aleria/db";
import { compare, genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export async function signIn(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  try {
    const email = (formData.get("email") as string).toLowerCase();
    const password = formData.get("password") as string;
    await _signIn("credentials", { redirectTo: "/feed", email, password });
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    logger.log("cannot signin", { type: typeof error, error });
    if (error instanceof AuthError) {
      switch (error.cause?.code) {
        case "Invalid credentials":
          return { status: "error", message: "invalid credentials" };
        case "No access":
          return { status: "error", message: "you are in waitlist queue" };
        case "User not found":
          return { status: "error", message: "user not found" };
        default:
          return { status: "error", message: "unknown error, investigating" };
      }
    }

    throw error;
  }
}

export async function changePassword(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const user = await getMe();
  const password = formData.get("password") as string;
  const newPassword = formData.get("new-password") as string;
  try {
    const dbUser = await getUserByEmail(user.email);

    if (dbUser) {
      const passwordsMatch = await compare(password, dbUser.password);

      if (passwordsMatch) {
        const salt = genSaltSync(10);
        const hash = hashSync(newPassword, salt);

        await db
          .update(users)
          .set({ password: hash })
          .where(eq(users.id, dbUser.id)); // i am shaking rn

        return { status: "success", message: "Password changed" };
      }
    }
    return { status: "error", message: "Invalid credentials" };
  } catch (error) {
    throw error;
  }
}

export async function signUp(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const email = (formData.get("email") as string).toLowerCase();
  const password = formData.get("password") as string;

  const domain = email.split("@")[1];
  const user = await getUserByEmail(email);

  const salt = genSaltSync(10);
  const hash = hashSync(password, salt);

  if (email?.length < 1 || password?.length < 1) {
    return { status: "error", message: "Invalid credentials" };
  }

  if (user) {
    return { status: "error", message: "email already registered" };
  }

  if (!process.env.NEXT_PUBLIC_FEATURE_NO_WHITELIST) {
    const domains = (await getDomains()).concat(domainWhitelist);

    if (!domains.includes(domain)) {
      const [user] = await db
        .insert(users)
        .values({ email, password: hash })
        .returning();

      await sendReport(`❓ new waitlist request: ${email}`, user);
      redirect("/auth/waitlist");
    }
  }

  try {
    await db
      .insert(userRoles)
      .values({ role: "whitelisted" })
      .onConflictDoNothing({ target: userRoles.role });

    const [user] = await db
      .insert(users)
      .values({ email, password: hash })
      .returning();

    await db.insert(usersToRoles).values({
      userId: user.id,
      role: "whitelisted",
    });

    await sendReport(`✅ whitelisted sign up: ${email}`, user);
  } catch (error) {
    logger.log("cannot signup", { error });

    return { status: "error", message: "unknown error, investigating" };
  }
  await _signIn("credentials", formData);
}

export async function signOut() {
  cookies().delete("zitadel.login.csrf");
  cookies().delete("zitadel.useragent");

  await _signOut({ redirectTo: "/auth/sign-in" });
}

export async function sendReport(message: string, user?: User) {
  const headersList = headers();
  const host = headersList.get("host");

  const formData = new FormData();
  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-63758");
  formData.append("text", message + " from " + host);

  if (user) {
    formData.append(
      "reply_markup",
      JSON.stringify({
        inline_keyboard: [
          [
            {
              text: "manage",
              url: `https://${host}/manage/${user.id}`,
            },
          ],
        ],
      }),
    );
  }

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
