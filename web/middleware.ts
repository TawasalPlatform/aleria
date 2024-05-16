import { authConfig } from "@/auth.config";
import NextAuth from "next-auth";
import { NextAuthRequest } from "next-auth/lib";

const { auth } = NextAuth(authConfig);

export const whitelist = [
  "mshaldzhiian@gmail.com",
  "kskirzha@edu.hse.ru",
  "kioltk@gmail.com",
  "a.muratidi@tawasal.ae",
  "aleria5@erodionov.ru",
  "intermyr@gmail.com",
];

export default auth((req: NextAuthRequest) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isLogsRoute = nextUrl.pathname.startsWith("/logs");

  const isAuthRoute = ["/auth/sign-in", "/auth/sign-up"].includes(
    nextUrl.pathname,
  );

  if (isApiAuthRoute) {
    return;
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL("/", nextUrl.toString()));
    }
    return;
  }

  if (!isLoggedIn) {
    let callbackUrl = nextUrl.pathname;
    if (nextUrl.search) {
      callbackUrl += nextUrl.search;
    }

    const encodedCallbackUrl = encodeURIComponent(callbackUrl);

    console.log("Redirecting to sign-in page");
    return Response.redirect(
      new URL(
        `/auth/sign-in?callbackUrl=${encodedCallbackUrl}`,
        nextUrl.toString(),
      ),
    );
  }

  if (isLogsRoute) {
    if (
      whitelist.includes(req.auth?.user.email) ||
      nextUrl.host === "localhost:3000"
    ) {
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
