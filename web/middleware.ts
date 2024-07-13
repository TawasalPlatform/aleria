import NextAuth from "next-auth";
import { NextAuthRequest } from "next-auth/lib";

import { whitelist } from "@/app/auth/whitelist";

import { blacklist } from "@/app/auth/blacklist";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req: NextAuthRequest) => {
  const { nextUrl } = req;
  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isLogsRoute = nextUrl.pathname.startsWith("/logs");

  const hasAccess =
    req.auth?.user?.roles?.includes("whitelisted") &&
    !blacklist.includes(req.auth?.user.email);

  const isAuthRoute = [
    "/auth/sign-in",
    "/auth/sign-up",
    "/auth/waitlist",
  ].includes(nextUrl.pathname);

  if (isApiAuthRoute) {
    return;
  }

  if (isAuthRoute) {
    if (hasAccess) {
      return Response.redirect(new URL("/", nextUrl.toString()));
    }
    return;
  }

  if (!hasAccess) {
    let callbackUrl = nextUrl.pathname;
    if (nextUrl.search) {
      callbackUrl += nextUrl.search;
    }

    const encodedCallbackUrl = encodeURIComponent(callbackUrl);

    return Response.redirect(
      new URL(
        `/auth/sign-in?callbackUrl=${encodedCallbackUrl}`,
        nextUrl.toString(),
      ),
    );
  }

  if (isLogsRoute) {
    if (req.auth?.user && whitelist.includes(req.auth?.user.email)) {
      return;
    }
    return Response.redirect(new URL(`/`, nextUrl.toString()));
  }

  return;
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api/trigger|api/retrieve|privacy-policy|api/sql).*)",
  ],
};
