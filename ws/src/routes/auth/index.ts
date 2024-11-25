import {
  db,
  getDomains,
  getUserByEmail,
  getUserRoles,
  userRoles,
  users,
  usersToRoles,
} from "@aleria/db";

import { sendReport } from "@aleria/ws/src/routes/auth/report";
import {
  createSession,
  generateSessionToken,
} from "@aleria/ws/src/routes/auth/session";
import { domainWhitelist } from "@aleria/ws/src/routes/auth/whitelist";
import { zValidator } from "@hono/zod-validator";

import { compareSync, genSaltSync, hashSync } from "bcrypt-ts";
import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { z } from "zod";

const schema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(3),
});

export const auth = new Hono()

  .post("/login", zValidator("json", schema), async (c) => {
    const { email, password } = c.req.valid("json");

    const user = await getUserByEmail(email);
    if (!user) {
      return c.json({ status: "error", error: "Unauthorized" }, 401);
    }

    const passwordsMatch = compareSync(password, user.password);
    if (!passwordsMatch) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const roles = await getUserRoles(user.id);
    if (roles.length === 0) {
      const host = c.req.header("Host");
      await sendReport({
        message: `🫵🤣 Tried to login, not whitelisted: ${email}`,
        host,
      });
      return c.json({ status: "error", error: "Forbidden" }, 403);
    }

    const token = generateSessionToken();
    const userAgent = c.req.header("User-Agent");
    const ipAddress = c.var.bindings.incoming.socket.remoteAddress;
    await createSession(token, user.id, userAgent, ipAddress);

    setCookie(c, "session", token);

    return c.json(
      {
        user: { ...user, password: undefined },
        token,
        roles: roles.map(({ role }) => role),
      },
      200,
    );
  })

  .post("/signup", zValidator("json", schema), async (c) => {
    const { email, password } = c.req.valid("json");

    const user = await getUserByEmail(email);
    if (user) {
      return c.json({ message: "email already registered" }, 409);
    }

    const salt = genSaltSync(10);
    const hash = hashSync(password, salt);

    const host = c.req.header("Host");
    const domain = email.split("@")[1];

    if (!process.env.NEXT_PUBLIC_FEATURE_NO_WHITELIST) {
      const domains = (await getDomains()).concat(domainWhitelist);

      if (!domains.includes(domain)) {
        const [user] = await db
          .insert(users)
          .values({ email, password: hash })
          .returning();

        await sendReport({
          message: `❓ new waitlist request: ${email}`,
          user,
          host,
        });

        return c.json({ message: "Waitlist request submitted" }, 202);
      }
    }

    try {
      await db
        .insert(userRoles)
        .values({ role: "whitelisted" })
        .onConflictDoNothing({ target: userRoles.role });

      const [user] = await db
        .insert(users)
        .values({ email, password: hash })
        .returning();

      await db.insert(usersToRoles).values({
        userId: user.id,
        role: "whitelisted",
      });

      await sendReport({
        message: `✅ whitelisted sign up: ${email}`,
        user,
        host,
      });

      return c.json({ message: "signed in" }, 200);
    } catch (error) {
      return c.json({ message: "internal server error" }, 500);
    }
  });
