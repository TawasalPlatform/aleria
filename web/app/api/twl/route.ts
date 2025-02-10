import { auth, setSessionTokenCookie } from "@/auth";
import { ip, userAgent } from "@/lib/request";
import { getTawasal } from "@/twl/tawasal-cookie";
import { db, userRoles, users, usersToRoles } from "@aleria/db";
import {
  createSession,
  generateSessionToken,
} from "@aleria/ws/src/routes/auth/session";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { session } = await auth();
  const { userId, firstName, lastName } = getTawasal();

  if (session) {
    return NextResponse.json(
      { error: "already have session" },
      { status: 400 },
    );
  }

  try {
    const user = await db.transaction(async (tx) => {
      await tx
        .insert(users)
        .values({
          email: userId.toString(),
          password: "0",
          name: `${firstName}${lastName ? " " + lastName : ""}`,
        })
        .onConflictDoNothing();

      const [user] = await tx.query.users.findMany({
        where: eq(users.email, userId.toString()),
      });

      return user;
    });

    await db
      .insert(userRoles)
      .values({ role: "1ihc" })
      .onConflictDoNothing({ target: userRoles.role });

    await db
      .insert(usersToRoles)
      .values([
        {
          userId: user.id,
          role: "whitelisted",
        },
        {
          userId: user.id,
          role: "1ihc",
        },
      ])
      .onConflictDoNothing();

    const token = generateSessionToken();

    const newSession = await createSession(token, user.id, userAgent(), ip());

    setSessionTokenCookie(token, newSession.expiresAt);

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
