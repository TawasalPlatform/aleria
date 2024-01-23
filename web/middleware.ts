import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

export const config = {
  matcher: ["/", "/create", "/chat", "/chat/:id*", "/api/chat"],
};

const users = [
  ["dev", "dev"],
  ["IHC", "ChiAbuDhabi2023!"],
  ["CHI", "AY5QJCESavxjHk7Ub3GtLW"],
  ["g42", "QNSYfFn2ekD4HpzV9rvgBx"],
  ["testuser", "5wYnTEXk2tb6"],
];

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const data = await supabase.auth.getSession();
  const userSession = data?.data?.session?.access_token;

  if (!userSession) {
    console.log('no data')
    return NextResponse.redirect(new URL('/auth', req.url))
  }
  return res;
  // const basicAuth = req.headers.get("authorization");
  //
  // if (basicAuth) {
  //   const authValue = basicAuth.split(" ")[1];
  //   const [user, pwd] = atob(authValue).split(":");
  //
  //   const isValidUser = users.some(
  //     ([validUser, validPassword]) =>
  //       user === validUser && pwd === validPassword
  //   );
  //
  //   const newHeaders = new Headers(req.headers);
  //   newHeaders.set("user", user);
  //
  //   if (isValidUser) {
  //     return NextResponse.next({ request: { headers: newHeaders } });
  //   }
  // }
  //
}
