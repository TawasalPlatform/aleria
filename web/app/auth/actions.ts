"use server";

import { getMe } from "@/app/actions";
import logger from "@/lib/logger";

import { db, getUserByEmail, resetTokens, users } from "@aleria/db";
import { invalidateSession } from "@aleria/ws/src/routes/auth/session";

import { genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { isRedirectError } from "next/dist/client/components/redirect";
import { headers } from "next/headers";

import { redirect } from "next/navigation";

import { api } from "@/api-client";
import { ip, userAgent } from "@/lib/request";

import {
  auth,
  AuthError,
  deleteSessionTokenCookie,
  setSessionTokenCookie,
} from "@/auth";
import { parseISO } from "date-fns";
import { z } from "zod";

export async function signIn(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  let redirectTo = "/feed";

  try {
    const email = (formData.get("email") as string).toLowerCase();
    const password = formData.get("password") as string;

    const parsedCredentials = z
      .object({
        email: z.string().email().toLowerCase(),
        password: z.string().min(3),
      })
      .safeParse({ email, password });

    if (parsedCredentials.success) {
      const { email, password } = parsedCredentials.data;

      const headersList = headers();
      const host = headersList.get("host");

      const res = await api().auth.login.$post({
        json: { email, password, host, ip: ip(), agent: userAgent() },
      });

      if (res.status === 200) {
        const { token, expiresAt, roles, subscriptionId } = await res.json();
        setSessionTokenCookie(token, parseISO(expiresAt));

        if (roles.length < 1) {
          redirectTo = "/auth/waitlist";
        }
        if (roles.length < 1 && subscriptionId) {
          redirectTo = `/onboarding/welcome/${subscriptionId}`;
        }
      } else {
        const { message } = await res.json();
        throw new AuthError(message, { code: res.status });
      }
    }
  } catch (error) {
    if (isRedirectError(error)) {
      return error.message;
    }

    logger.log("cannot signin", { type: typeof error, error });
    if (error instanceof AuthError) {
      switch (error.cause.code) {
        case 401:
          return { status: "error", message: "invalid credentials" };
        case 402:
          return { status: "error", message: error.message };
        case 403:
          return { status: "error", message: "you are in waitlist queue" };
        case 404:
          return { status: "error", message: "user not found" };
        default:
          return { status: "error", message: "unknown error, investigating" };
      }
    }

    return JSON.stringify(error);
  }

  redirect(redirectTo);
}

export async function signUp(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const email = (formData.get("email") as string).toLowerCase();
  const password = formData.get("password") as string;

  const headersList = headers();
  const host = headersList.get("host");

  const res = await api().auth.signup.$post({
    json: { email, password, host },
  });

  if (res.ok) {
    await signIn(
      {
        status: "",
        message: "",
      },
      formData,
    );
  } else {
    const { message } = await res.json();
    return { status: "error", message };
  }
}

export async function signOut() {
  const { session } = await auth();
  if (session === null) {
    return;
  }
  invalidateSession(session.id);
  deleteSessionTokenCookie();
  return redirect("/auth/sign-in");
}

export async function changePassword(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const user = await getMe();
  const newPassword = formData.get("new-password") as string;
  try {
    const dbUser = await getUserByEmail(user.email);

    if (dbUser) {
      const salt = genSaltSync(10);
      const hash = hashSync(newPassword, salt);

      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({ password: hash })
          .where(eq(users.id, dbUser.id));

        await tx.delete(resetTokens).where(eq(resetTokens.userId, dbUser.id));
      });

      redirect("/");
    }
    return { status: "error", message: "Invalid credentials" };
  } catch (error) {
    throw error;
  }
}

export async function forgotPassword(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const email = formData.get("email") as string;

  await api().auth.reset.$post({
    json: { email },
  });

  return { status: "success", message: "email with link sent to " + email };
}
