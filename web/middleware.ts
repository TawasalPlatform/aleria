import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

export const config = {
  matcher: ["/", "/create", "/chat", "/chat/:id*", "/api/chat", "/auth"],
};

const users = [
  ["dev", "dev"],
  ["IHC", "ChiAbuDhabi2023!"],
  ["CHI", "AY5QJCESavxjHk7Ub3GtLW"],
  ["g42", "QNSYfFn2ekD4HpzV9rvgBx"],
  ["testuser", "5wYnTEXk2tb6"],
];

export async function middleware(req: NextRequest) {

  const basicAuth = req.headers.get("authorization");
  const url = req.nextUrl;

  if (basicAuth) {
    const authValue = basicAuth.split(" ")[1];
    const [user, pwd] = atob(authValue).split(":");

    const isValidUser = users.some(
      ([validUser, validPassword]) =>
        user === validUser && pwd === validPassword
    );

    const newHeaders = new Headers(req.headers);
    newHeaders.set("user", user);

    if (isValidUser) {
      return NextResponse.next({ request: { headers: newHeaders } });
    }
  }

  url.pathname = "/api/auth";

  return NextResponse.rewrite(url);
}
