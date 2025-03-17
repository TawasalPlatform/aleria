"use server";

import initApi from "@/api-client";
import { getMe } from "@/app/actions";
import {
  auth,
  AuthError,
  deleteSessionTokenCookie,
  setSessionTokenCookie,
} from "@/auth";
import { ip, userAgent } from "@/lib/request";
import { invalidateSession } from "@aleria/api/src/routes/auth/session";
import { db, getUserByEmail, users } from "@aleria/db";
import { compare, genSaltSync, hashSync } from "bcrypt-ts";
import { parseISO } from "date-fns";
import { eq } from "drizzle-orm";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

export async function signIn(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const api = await initApi();

  let redirectTo = (formData.get("redirectTo") as string) || "/";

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

      const headersList = await headers();
      const host = headersList.get("host");

      const res = await api.auth.login.$post({
        json: {
          email,
          password,
          host,
          ip: await ip(),
          agent: await userAgent(),
        },
      });

      if (res.status === 200) {
        const { token, expiresAt, roles } = await res.json();
        setSessionTokenCookie(token, parseISO(expiresAt));

        if (roles.length < 1) {
          redirectTo = "/auth/waitlist";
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

    console.log("cannot signin", { type: typeof error, error });
    if (error instanceof AuthError) {
      switch (error.cause.code) {
        case 400:
          return { status: "error", message: error.message };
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

    return JSON.stringify(error);
  }

  redirect(redirectTo);
}

export async function signUp(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const api = await initApi();

  const email = (formData.get("email") as string).toLowerCase();
  const password = formData.get("password") as string;

  const headersList = await headers();
  const host = headersList.get("host");

  const res = await api.auth.signup.$post({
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
  const password = formData.get("password") as string;
  const newPassword = formData.get("new-password") as string;
  try {
    const dbUser = await getUserByEmail(user.email);

    if (dbUser && dbUser.password) {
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

export async function forgotPassword(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  const api = await initApi();
  const email = formData.get("email") as string;

  await api.auth.reset.$post({
    json: { email },
  });

  return { status: "success", message: "Password reset email sent" };
}
