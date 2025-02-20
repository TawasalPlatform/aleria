import {
  datalake,
  db,
  getAvailableSlots,
  getSubByOwner,
  getTeamBySub,
  getUserByEmail,
  getUserRoles,
  getUserTeams,
  initTeamUser,
  nanoid,
  resetTokens,
  sessions,
  subscriptions,
  teams,
  updateUserPassword,
  userRoles,
  users,
  userSettings,
  usersToRoles,
  usersToTeams,
} from "@aleria/db";
import { sendEmail } from "@aleria/jobs/src/email-sender";
import { sendReport } from "@aleria/ws/src/routes/auth/report";

import {
  createSession,
  generateSessionToken,
  validateSessionToken,
} from "@aleria/ws/src/routes/auth/session";

import { sendJoinInvite } from "@aleria/ws/src/routes/subscriptions/invite";
import { zValidator } from "@hono/zod-validator";

import { compareSync, genSaltSync, hashSync } from "bcrypt-ts";
import { eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { setCookie } from "hono/cookie";
import { z } from "zod";

export async function createUser({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const salt = genSaltSync(10);
  const hash = hashSync(password, salt);

  return await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ email, password: hash })
      .returning();

    await tx
      .insert(userSettings)
      .values({ userId: user.id })
      .onConflictDoNothing();

    datalake.createUser(user.id).catch((e) =>
      sendReport({
        message: `Cannot create datalake user for ${user.id} ${e.message}`,
        host: `ws`,
      }),
    );

    return user;
  });
}

const schema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(3),
  host: z.string().nullable().optional(),
  ip: z.string().nullable().optional(),
  agent: z.string().nullable().optional(),
});

const onboardingSchema = z.object({
  emails: z.string().email().array(),
  userId: z.string(),
  teamId: z.string(),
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

    const subscription = await getSubByOwner(user.email);
    if (subscription && (subscription.suspended || subscription.canceled)) {
      return c.json(
        { message: "your subscription has been canceled or suspended" },
        402,
      );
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
        subscriptionId: subscription?.id,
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

    if (!process.env.NEXT_PUBLIC_FEATURE_NO_WHITELIST) {
      const user = await createUser({ email, password });

      await sendReport({
        message: `❓ new waitlist request: ${email}`,
        user,
        host,
      });

      return c.json({ message: "waitlist request submitted" }, 200);
    }

    try {
      await db
        .insert(userRoles)
        .values({ role: "whitelisted" })
        .onConflictDoNothing({ target: userRoles.role });

      const user = await createUser({ email, password });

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

  .delete("/terminate/:sessionId", async (c) => {
    const { sessionId } = c.req.param();

    try {
      await db.delete(sessions).where(eq(sessions.id, sessionId));

      return c.json({ message: `deleted session ${sessionId}` }, 200);
    } catch (e) {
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
            text: `
              you requested a password reset.

              click the link below to set a new password:
              ${process.env.NEXT_PUBLIC_WS_API_URL}/auth/reset/${token}

              if you didn't request this, ignore this email.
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

    return c.redirect(`${process.env.PUBLIC_URL}/settings`);
  })

  .post(
    "/etisalat",
    zValidator("json", schema.extend({ subscriptionId: z.string() })),
    async (c) => {
      const { email, password, host, subscriptionId } = c.req.valid("json");
      const team = await getTeamBySub(subscriptionId);
      const [subscription] = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, subscriptionId));

      await db
        .insert(userRoles)
        .values([{ role: "whitelisted" }, { role: "etisalat" }])
        .onConflictDoNothing({ target: userRoles.role });

      if (subscription.suspended || subscription.canceled) {
        return c.json(
          { message: "your subscription has been canceled or suspended" },
          402,
        );
      }

      if (team) {
        const user = await getUserByEmail(email);
        // user already exists - add to team
        if (user) {
          // check if user has access to team or has no teams
          const userTeams = (await getUserTeams(user.id))?.map(({ id }) => id);
          if (!userTeams?.includes(team.id) && userTeams?.length !== 0) {
            return c.json({ message: "unauthorized" }, 401);
          }
          // just in case
          if (user.password) {
            const passwordsMatch = compareSync(password, user.password);
            if (!passwordsMatch) {
              return c.json({ message: "unauthorized" }, 401);
            }
          }

          // set password instead of null
          const salt = genSaltSync(10);
          const hash = hashSync(password, salt);

          await updateUserPassword(hash, user.id);
          await initTeamUser(user.id, team.id);

          const roles = await getUserRoles(user.id);
          const token = generateSessionToken();
          const userAgent = c.req.header("User-Agent");
          const ipAddress = c.var.bindings.incoming.socket.remoteAddress;
          const session = await createSession(
            token,
            user.id,
            userAgent,
            ipAddress,
          );

          await sendReport({
            message: `✅🔴 new user ${email} joined team ${team.name} with ${subscription.planId} subscription`,
            user,
            host,
          });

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
        }

        if (!user) {
          const availableSlots = await getAvailableSlots(subscriptionId);
          if (availableSlots && availableSlots > 0) {
            const newUser = await createUser({ email, password });

            await initTeamUser(newUser.id, team.id);
            const roles = await getUserRoles(newUser.id);

            const token = generateSessionToken();
            const userAgent = c.req.header("User-Agent");
            const ipAddress = c.var.bindings.incoming.socket.remoteAddress;
            const session = await createSession(
              token,
              newUser.id,
              userAgent,
              ipAddress,
            );

            await sendReport({
              message: `✅🔴 new user ${email} joined team ${team.name} with ${subscription.planId} subscription`,
              user: newUser,
              host,
            });

            setCookie(c, "session", token);
            return c.json(
              {
                user: { ...newUser, password: undefined },
                token,
                expiresAt: session.expiresAt,
                roles: roles.map(({ role }) => role),
              },
              200,
            );
          } else {
            await sendReport({
              message: `🫵🤣 Tried to login, no free slots in the team: ${email}`,
              host,
            });
            return c.json({ message: "no available slots in the team" }, 402);
          }
        }
      } else {
        // create owner account
        // check if owner was already registered and approved
        let user = await getUserByEmail(email);
        if (!user) {
          const newUser = await createUser({ email, password });
          user = newUser;
        }

        await initTeamUser(user.id);

        const roles = await getUserRoles(user.id);
        const token = generateSessionToken();
        const userAgent = c.req.header("User-Agent");
        const ipAddress = c.var.bindings.incoming.socket.remoteAddress;
        const session = await createSession(
          token,
          user.id,
          userAgent,
          ipAddress,
        );

        await sendReport({
          message: `✅🔴 ${subscription.planId} subscription activated by ${email} for ${subscription.quantity} members`,
          user: user,
          host,
        });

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
      }
    },
  )

  .post("/onboarding", zValidator("json", onboardingSchema), async (c) => {
    const { emails, teamId, userId } = c.req.valid("json");

    await db.transaction(async (tx) => {
      await tx
        .insert(usersToTeams)
        .values({
          teamId,
          userId: userId,
          role: "owner" as const,
          active: true,
        })
        .onConflictDoUpdate({
          target: [usersToTeams.userId, usersToTeams.teamId],
          set: {
            role: "owner",
            active: true,
          },
        });

      await tx
        .insert(users)
        .values(
          emails.map((email) => ({
            email,
            password: "",
          })),
        )
        .onConflictDoNothing();

      const teamMembers = await tx
        .select()
        .from(users)
        .where(inArray(users.email, emails));

      await tx
        .insert(userSettings)
        .values(
          teamMembers.map((member) => ({
            userId: member.id,
          })),
        )
        .onConflictDoNothing();

      await tx
        .insert(usersToTeams)
        .values(
          teamMembers.map((member) => ({
            teamId,
            userId: member.id,
            role: "member" as const,
            active: false,
          })),
        )
        .onConflictDoNothing();
    });

    const [team] = await db.select().from(teams).where(eq(teams.id, teamId));
    const joinLink = `${process.env.PUBLIC_URL}/onboarding/join/${team.inviteToken}`;

    emails.map(async (email) => {
      await sendJoinInvite(email, joinLink, team?.name);
    });

    return c.json(
      {
        message: "success",
      },
      200,
    );
  });
