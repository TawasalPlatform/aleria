import { SessionValidationResult } from "@aleria/db";
import { validateSessionToken } from "@aleria/ws/src/routes/auth/session";
import { cookies, headers } from "next/headers";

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
  const cookieStore = cookies();
  const token = cookieStore.get("session")?.value ?? null;
  if (token === null) {
    return { session: null, user: null };
  }
  const result = await validateSessionToken(token);
  return result;
});

export function setSessionTokenCookie(token: string, expiresAt: Date) {
  const cookieStore = cookies();
  const [hostname] = headers().get("Host")!.split(":");
  cookieStore.set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
    domain: `.${hostname}`,
  });
}

export function deleteSessionTokenCookie() {
  const cookieStore = cookies();
  const [hostname] = headers().get("Host")!.split(":");
  cookieStore.set("session", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
    domain: `.${hostname}`,
  });
}
