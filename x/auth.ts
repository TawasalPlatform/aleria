import { validateSessionToken } from "@aleria/api/src/routes/auth/session";
import { SessionValidationResult } from "@aleria/db";
import { cookies } from "next/headers";

import { cache } from "react";

export class AuthError extends Error {
  cause: { code: number };

  constructor(message: string, cause: { code: number }) {
    super(message);
    this.cause = cause;
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

export const auth = cache(async (): Promise<SessionValidationResult> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value ?? null;
  if (token === null) {
    return { session: null, user: null };
  }
  const result = await validateSessionToken(token);
  return result;
});

export async function setSessionTokenCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function deleteSessionTokenCookie() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
}
