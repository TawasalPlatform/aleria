import { headers } from "next/headers";
import { NextResponse } from "next/server";

import type { NextRequest } from "next/server";

export const config = {
  matcher: [
    "/((?!api/migrate-session|api/twl|_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};

export async function middleware(request: NextRequest): Promise<NextResponse> {
  if (request.method === "GET") {
    const response = NextResponse.next();
    const token = request.cookies.get("session")?.value ?? null;
    const authjstoken =
      request.cookies.get("__Secure-authjs.session-token")?.value ??
      request.cookies.get("authjs.session-token")?.value ??
      null;

    if (token !== null) {
      // Only extend cookie expiration on GET requests since we can be sure
      // a new session wasn't set when handling the request.
      const [hostname] = headers().get("Host")!.split(":");
      response.cookies.set("session", token, {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        domain: `.${hostname}`,
      });
    }

    if (authjstoken !== null && token === null) {
      // Redirect to the migrate-session route
      const originalUrl =
        request.nextUrl.protocol +
        request.headers.get("host") +
        request.nextUrl.pathname;

      const migrateUrl = new URL("/api/migrate-session", originalUrl);
      return NextResponse.redirect(migrateUrl);
    }

    return response;
  }

  const originHeader = request.headers.get("Origin");
  const hostHeader = request.headers.get("Host");

  // NOTE: You may need to use `X-Forwarded-Host` instead
  if (originHeader === null || hostHeader === null) {
    return new NextResponse(null, {
      status: 403,
    });
  }
  let origin: URL;
  try {
    origin = new URL(originHeader);
  } catch {
    return new NextResponse(null, {
      status: 403,
    });
  }
  if (origin.host !== hostHeader) {
    return new NextResponse(null, {
      status: 403,
    });
  }
  return NextResponse.next();
}
