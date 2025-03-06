import { apiLogger } from "@aleria/ws/src/logger";
import { getTeams } from "@aleria/ws/src/routes/teams/get-teams";

import {
  db,
  deleteAccount,
  getUserPlan,
  getUserSettings,
  getUserSubscription,
  initUserSettings,
  subscriptions as subscriptionsSchema,
  updateUserSettings,
  UserRoles,
  users as userSchema,
  UserSettings,
  usersToRoles,
  usersToTeams,
} from "@aleria/db";
import { sendReport } from "@aleria/ws/src/routes/auth/report";
import { zValidator } from "@hono/zod-validator";
import { and, count, eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";

const logger = apiLogger();

export const users = new Hono()
  .get("/me", async (c) => {
    const user = c.var.user;
    return c.json({ status: "ok", user: { ...user, password: undefined } });
  })

  .get(
    "/:userId/teams",

    async (c) => {
      const { userId } = c.req.param();

      const teamIds = await db.query.usersToTeams.findMany({
        where: eq(usersToTeams.userId, userId),
        columns: { teamId: true },
      });

      if (teamIds.length > 0) {
        const teams = await getTeams(teamIds.map(({ teamId }) => teamId));

        return c.json(teams, 200);
      } else {
        return c.json({ message: "team not found" }, 404);
      }
    },
  )

  .post("/settings", async (c) => {
    const user = c.var.user;
    const settings = await initUserSettings(user.id);
    logger.debug("init user settings", { user });

    return c.json({ status: "ok", settings });
  })

  .post(
    "/:userId/roles",
    zValidator(
      "json",
      z.object({
        role: z.custom<UserRoles>(),
      }),
    ),
    async (c) => {
      const { userId } = c.req.param();
      const { role } = c.req.valid("json");

      const userRoles = await db
        .insert(usersToRoles)
        .values({
          userId,
          role,
        })
        .returning();

      return c.json(userRoles, 200);
    },
  )

  .delete(
    "/:userId/roles",
    zValidator(
      "json",
      z.object({
        role: z.custom<UserRoles>(),
      }),
    ),
    async (c) => {
      const { userId } = c.req.param();
      const { role } = c.req.valid("json");

      const userRoles = await db
        .delete(usersToRoles)
        .where(
          and(eq(usersToRoles.userId, userId), eq(usersToRoles.role, role)),
        )
        .returning();

      return c.json(userRoles, 200);
    },
  )

  .get("/settings", async (c) => {
    const user = c.var.user;
    const settings = await getUserSettings(user?.id);
    logger.debug("get user settings", { user });

    return c.json({ status: "ok", settings }, 200);
  })
  .get("/plan", async (c) => {
    const user = c.var.user;
    const subscription = await getUserPlan(user?.id);
    logger.debug("get user plan", { user });

    return c.json({ status: "ok", subscription });
  })
  .get("/:email/subscriptions", async (c) => {
    const { email } = c.req.param();

    const subscriptions = await db.query.subscriptions.findMany({
      where: eq(subscriptionsSchema.email, email),
      with: { team: { with: { users: true } } },
    });

    return c.json(subscriptions, 200);
  })
  .get("/subscription", async (c) => {
    const user = c.var.user;
    const subscription = await getUserSubscription(user.id);

    return c.json(subscription, 200);
  })

  .put(
    "/:email",
    zValidator(
      "json",
      z.object({
        newEmail: z.string(),
        host: z.string().optional().nullable(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { email } = c.req.param();
      const { newEmail, host } = c.req.valid("json");

      const [{ userCount }] = await db
        .select({ userCount: count() })
        .from(userSchema)
        .where(eq(userSchema.email, newEmail));

      if (userCount > 0) {
        return c.json(`${newEmail} is already reserved`, 401);
      }

      await db
        .update(userSchema)
        .set({ email: newEmail })
        .where(eq(userSchema.email, email));

      await db
        .update(subscriptionsSchema)
        .set({ email: newEmail })
        .where(eq(subscriptionsSchema.email, email));

      await sendReport({
        message: `📧 ${email} changed to ${newEmail} by ${user.email}`,
        email: newEmail,
        host,
      });

      return c.json(`succesfully changed email to: ${newEmail}`, 200);
    },
  )
  .put(
    "/update",
    zValidator(
      "json",
      z.object({
        settings: z.custom<Partial<UserSettings>>(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { settings } = c.req.valid("json");
      logger.debug("update user settings req body", { settings });

      const res = await updateUserSettings(settings, user.id);

      return c.json({
        status: "ok",
        settings: res,
      });
    },
  )
  .post("/delete-account", async (c) => {
    const user = c.var.user;

    await deleteAccount(user.id);

    return c.json({ message: "account deleted" }, 200);
  });
