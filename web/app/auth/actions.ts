"use server";

import { getMe } from "@/app/actions";
import { signIn as _signIn, signOut as _signOut } from "@/auth";
import logger from "@/lib/logger";

import { db, getUserByEmail, User, users } from "@aleria/db";

import { compare, genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect";
import { headers } from "next/headers";

import { redirect } from "next/navigation";

import { api } from "@/api-client";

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

  const headersList = headers();
  const host = headersList.get("host");

  const res = await api.auth.signup.$post({
    json: { email, password, host },
  });

  if (res.status === 200) {
    return await signIn(
      {
        status: "",
        message: "",
      },
      formData,
    );
  } else if (res.status === 202) {
    redirect("/auth/waitlist");
  } else {
    const error: any = await res.json();

    return { status: "error", message: error.message };
  }
}

export async function signOut() {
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
