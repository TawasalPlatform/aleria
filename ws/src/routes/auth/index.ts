import {
  db,
  getDomains,
  getUserByEmail,
  getUserRoles,
  nanoid,
  resetTokens,
  userRoles,
  users,
  usersToRoles,
} from "@aleria/db";
import { sendEmail } from "@aleria/jobs/src/email-sender";
import { sendReport } from "@aleria/ws/src/routes/auth/report";
import {
  createSession,
  generateSessionToken,
  validateSessionToken,
} from "@aleria/ws/src/routes/auth/session";
import { domainWhitelist } from "@aleria/ws/src/routes/auth/whitelist";
import { zValidator } from "@hono/zod-validator";
import { compareSync, genSaltSync, hashSync } from "bcrypt-ts";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { z } from "zod";

const schema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(3),
  host: z.string().nullable().optional(),
  ip: z.string().nullable().optional(),
  agent: z.string().nullable().optional(),
});

export const auth = new Hono()

  .get("/validate/:token", async (c) => {
    const { token } = c.req.param();

    const result = await validateSessionToken(token);
    if (!result.user) return c.json({ error: "token invalid" }, 403);

    return c.json(result, 200);
  })

  .post("/login", zValidator("json", schema), async (c) => {
    const { email, password, host, ip, agent } = c.req.valid("json");

    const user = await getUserByEmail(email);
    if (!user) {
      return c.json({ message: "user not found" }, 404);
    }

    const passwordsMatch = compareSync(password, user.password);
    if (!passwordsMatch) {
      return c.json({ message: "unauthorized" }, 401);
    }

    const roles = await getUserRoles(user.id);

    if (roles.length === 0) {
      await sendReport({
        message: `🫵🤣 Tried to login, not whitelisted: ${email}`,
        host: host || c.req.header("Host"),
      });
    }

    const token = generateSessionToken();

    const userAgent = agent || c.req.header("User-Agent");
    const ipAddress = ip || c.var.bindings.incoming.socket.remoteAddress;

    const session = await createSession(token, user.id, userAgent, ipAddress);

    setCookie(c, "session", token);

    return c.json(
      {
        user: { ...user, password: undefined },
        token,
        expiresAt: session.expiresAt,
        roles: roles.map(({ role }) => role),
      },
      200,
    );
  })

  .post("/signup", zValidator("json", schema), async (c) => {
    const { email, password, host } = c.req.valid("json");

    const user = await getUserByEmail(email);
    if (user) {
      return c.json({ message: "email already registered" }, 409);
    }

    const salt = genSaltSync(10);
    const hash = hashSync(password, salt);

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

        return c.json({ message: "waitlist request submitted" }, 200);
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

      return c.json({ message: "signed up" }, 200);
    } catch (error) {
      return c.json({ message: "internal server error" }, 500);
    }
  })

  .post(
    "/reset",
    zValidator(
      "json",
      z.object({
        email: z.string().email().toLowerCase(),
      }),
    ),
    async (c) => {
      const { email } = c.req.valid("json");

      const dbUser = await getUserByEmail(email.trim().toLowerCase());
      if (dbUser) {
        const token = nanoid(48);
        await db
          .insert(resetTokens)
          .values({
            userId: dbUser.id,
            token,
          })
          .onConflictDoUpdate({
            target: resetTokens.userId,
            set: {
              token,
              createdAt: new Date(),
              expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
            },
          });

        await sendEmail({
          service: "resend",
          payload: {
            from: "aleria <aleria@aleria.com>",
            to: [dbUser.email],
            subject: "aleria password reset",
            text: `you requested reset of your password

use the link below to set up a new password for your account

${process.env.NEXT_PUBLIC_WS_API_URL}/auth/reset/${token}
          `.trim(),
          },
        });
        return c.json({ message: "ok" }, 200);
      }
      return c.json({ message: "no such user" }, 403);
    },
  )

  .get("/reset/:token", async (c) => {
    const { token } = c.req.param();

    const user = await db.query.resetTokens.findFirst({
      where: eq(resetTokens.token, token),
    });
    if (!user || user.expiresAt <= new Date()) {
      return c.redirect(`${process.env.PUBLIC_URL}/auth/forgot`);
    }

    const sessionToken = generateSessionToken();
    const { expiresAt } = await createSession(
      sessionToken,
      user.userId,
      c.req.header("User-Agent"),
      c.var.bindings.incoming.socket.remoteAddress,
    );

    const [url] = c.req.header("Host")!.split(":");
    const hostname = url.split(".").slice(-2).join(".");

    setCookie(c, "session", sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      expires: expiresAt,
      path: "/",
      domain: `.${hostname}`,
    });

    await db.delete(resetTokens).where(eq(resetTokens.userId, user.userId));

    return c.redirect(`${process.env.PUBLIC_URL}/settings`);
  })

  .post(
    "/etisalat",
    zValidator("json", schema.extend({ subscriptionId: z.string() })),
    async (c) => {
      const { email, password, host, subscriptionId } = c.req.valid("json");

      let user = await getUserByEmail(email);

      if (!user) {
        const salt = genSaltSync(10);
        const hash = hashSync(password, salt);

        const [newUser] = await db
          .insert(users)
          .values({ email, password: hash })
          .returning();

        user = newUser;

        await db
          .insert(userRoles)
          .values([{ role: "whitelisted" }, { role: "etisalat" }])
          .onConflictDoNothing({ target: userRoles.role });

        await db.insert(usersToRoles).values([
          {
            userId: newUser.id,
            role: "whitelisted",
          },
          {
            userId: newUser.id,
            role: "etisalat",
          },
        ]);

        await sendReport({
          message: `✅🔴 e& sign up: ${email}`,
          user: newUser,
          host,
        });
      }

      const passwordsMatch = compareSync(password, user.password);
      if (!passwordsMatch) {
        return c.json({ message: "unauthorized" }, 401);
      }

      const roles = await getUserRoles(user.id);
      if (roles.length === 0) {
        await sendReport({
          message: `🫵🤣 Tried to login, not whitelisted: ${email}`,
          host,
        });
        return c.json({ message: "forbidden" }, 403);
      }

      const token = generateSessionToken();
      const userAgent = c.req.header("User-Agent");
      const ipAddress = c.var.bindings.incoming.socket.remoteAddress;
      const session = await createSession(token, user.id, userAgent, ipAddress);

      setCookie(c, "session", token);

      return c.json(
        {
          user: { ...user, password: undefined },
          token,
          expiresAt: session.expiresAt,
          roles: roles.map(({ role }) => role),
        },
        200,
      );
    },
  );
