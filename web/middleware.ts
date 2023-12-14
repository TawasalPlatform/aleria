import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: ["/", "/create", "/chat", "/chat/:id*"],
};

const users = [
  ["dev", "dev"],
  ["IHC", "ChiAbuDhabi2023!"],
  ["CHI", "AY5QJCESavxjHk7Ub3GtLW"],
];

export function middleware(req: NextRequest) {
  const basicAuth = req.headers.get("authorization");
  const url = req.nextUrl;

  if (basicAuth) {
    const authValue = basicAuth.split(" ")[1];
    const [user, pwd] = atob(authValue).split(":");

    const isValidUser = users.some(
      ([validUser, validPassword]) =>
        user === validUser && pwd === validPassword
    );

    if (isValidUser) {
      return NextResponse.next();
    }
  }

  url.pathname = "/api/auth";

  return NextResponse.rewrite(url);
}
