import { auth, setSessionTokenCookie } from "@/auth";
import { ip, userAgent } from "@/lib/request";
import {
  createSession,
  generateSessionToken,
} from "@aleria/ws/src/routes/auth/session";
import { getToken } from "@auth/core/jwt";
import { cookies, headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.AUTH_SECRET!; // Ensure this matches the secret used in Next-Auth

type User = {
  id: string;
  createdAt: string; // ISO 8601 datetime string
  updatedAt: string; // ISO 8601 datetime string
  email: string;
  roles: string[];
  accessToken: string;
};

type TokenPayload = {
  email: string;
  sub: string;
  user: User;
  iat: number; // Issued At timestamp
  exp: number; // Expiration timestamp
  jti: string; // JWT ID
};

export async function GET(request: NextRequest) {
  const { session } = await auth();

  if (session) {
    return NextResponse.json(
      { error: "already have session" },
      { status: 400 },
    );
  }

  try {
    const oldToken = (await getToken({
      req: request,
      secret: JWT_SECRET,
      secureCookie: process.env.NODE_ENV === "production",
    })) as TokenPayload;

    if (!oldToken) {
      return NextResponse.json(
        { error: "no session token found" },
        { status: 401 },
      );
    }

    const token = generateSessionToken();

    await createSession(token, oldToken.user.id, userAgent(), ip());

    const currentDate = new Date();
    const expiresAt = new Date(
      currentDate.setMonth(currentDate.getMonth() + 1),
    );

    setSessionTokenCookie(token, expiresAt);

    const cookieStore = cookies();
    const [hostname] = headers().get("Host")!.split(":");

    cookieStore.set("authjs.session-token", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/",
      domain: `.${hostname}`,
    });

    cookieStore.set("__Secure-authjs.session-token", "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/",
      domain: `.${hostname}`,
    });

    const originalUrl =
      request.nextUrl.protocol +
      request.headers.get("host") +
      request.nextUrl.pathname;
    return NextResponse.redirect(new URL("/", originalUrl));
  } catch (error) {
    return NextResponse.json(
      { error: "invalid session token" },
      { status: 401 },
    );
  }
}
