import { Hono } from "hono";

import {
  db,
  getUserByEmail,
  subscriptions as subs,
  teams,
  usersToTeams,
} from "@aleria/db";
import { zValidator } from "@hono/zod-validator";
import { and, count, eq } from "drizzle-orm";
import { Resend } from "resend";
import { z } from "zod";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

export const subscriptions = new Hono()
  .get("/:subscriptionID", async (c) => {
    const { subscriptionID } = c.req.param();

    const [subscription] = await db
      .select()
      .from(subs)
      .where(eq(subs.id, subscriptionID));

    return c.json(subscription);
  })
  .post(
    "/",
    zValidator(
      "json",
      z.object({
        planId: z.enum(["lite", "pro"]),
        emailAddress: z.string().email(),
        quantity: z.number().min(1),
      }),
    ),
    async (c) => {
      const { emailAddress, planId, quantity } = c.req.valid("json");

      const user = await getUserByEmail(emailAddress);

      const [subscription] = await db
        .insert(subs)
        .values({ email: emailAddress, planId, quantity })
        .returning();

      await resend.emails.send({
        from: "aleria <aleria@aleria.cloud>",
        to: [emailAddress],
        subject: "welcome to aleria",
        html: `<a href="${process.env.PUBLIC_URL}/e&/welcome/${subscription.id}">complete onboarding</a>`.toString(),
      });

      return c.json({ subscriptionID: subscription.id }, 201);
    },
  )

  .post("/:subscriptionID/suspend", async (c) => {
    const { subscriptionID } = c.req.param();

    const [subscription] = await db
      .select()
      .from(subs)
      .where(eq(subs.id, subscriptionID));

    if (!subscription) {
      return c.json({ message: "Subscription ID not found" }, 404);
    }

    if (subscription.canceled) {
      return c.json({ message: "Subscription is already canceled" }, 400);
    }

    const [updatedSubscription] = await db
      .update(subs)
      .set({ suspended: true })
      .where(eq(subs.id, subscriptionID))
      .returning();

    return c.json({ message: "Subscription successfully suspended" }, 200);
  })

  .post(
    "/:subscriptionID/reactivate",

    async (c) => {
      const { subscriptionID } = c.req.param();

      const [subscription] = await db
        .select()
        .from(subs)
        .where(eq(subs.id, subscriptionID));

      if (!subscription) {
        return c.json({ message: "Subscription ID not found" }, 404);
      }

      if (!subscription.suspended) {
        return c.json({ message: "Subscription is already active" }, 400);
      }

      if (subscription.canceled) {
        return c.json(
          { message: "Subscription is canceled and cannot be reactivated" },
          400,
        );
      }

      const [updatedSubscription] = await db
        .update(subs)
        .set({ suspended: false })
        .where(eq(subs.id, subscriptionID))
        .returning();

      return c.json({ message: "Subscription successfully reactivated" }, 200);
    },
  )

  .post(
    "/:subscriptionID/cancel",
    zValidator(
      "json",
      z.object({
        reason: z.enum(["cease", "cancel"]),
      }),
    ),
    async (c) => {
      const { subscriptionID } = c.req.param();
      const { reason } = c.req.valid("json");

      const [subscription] = await db
        .select()
        .from(subs)
        .where(eq(subs.id, subscriptionID));

      if (!subscription) {
        return c.json({ message: "Subscription ID not found" }, 404);
      }

      if (subscription.canceled) {
        return c.json({ message: "Subscription is already canceled" }, 400);
      }

      const [updatedSubscription] = await db
        .update(subs)
        .set({ canceled: true, cancelReason: reason })
        .where(eq(subs.id, subscriptionID))
        .returning();

      return c.json({ message: "Subscription successfully canceled" }, 200);
    },
  )

  .post(
    "/:subscriptionID/quantity",
    zValidator(
      "json",
      z.object({
        quantity: z.number().min(1),
        isForce: z.boolean().default(false),
      }),
    ),
    async (c) => {
      const { subscriptionID } = c.req.param();
      const { quantity, isForce } = c.req.valid("json");

      // Check if the subscription exists
      const [subscription] = await db
        .select()
        .from(subs)
        .where(eq(subs.id, subscriptionID));

      if (!subscription) {
        return c.json({ message: "Subscription ID not found" }, 404);
      }

      if (subscription.canceled) {
        return c.json(
          { message: "Subscription is canceled and cannot be modified" },
          400,
        );
      }

      const activeUsersCount = await db
        .select({ count: count() })
        .from(usersToTeams)
        .innerJoin(teams, eq(teams.id, usersToTeams.teamId))
        .where(
          and(
            eq(usersToTeams.active, true),
            eq(teams.subscriptionsId, subscriptionID),
          ),
        );

      if (quantity < activeUsersCount[0].count && !isForce) {
        return c.json(
          { message: "New quantity is less than the current usage" },
          409,
        );
      }

      if (isForce) {
        const [updatedSubscription] = await db
          .update(subs)
          .set({ quantity })
          .where(eq(subs.id, subscriptionID))
          .returning();

        return c.json(
          { message: "Subscription quantity successfully updated" },
          200,
        );
      } else {
        return c.json({ allowed: true }, 200);
      }
    },
  )

  .post(
    "/:subscriptionID/plan",
    zValidator(
      "json",
      z.object({
        planId: z.enum(["lite", "pro"]),
      }),
    ),
    async (c) => {
      const { subscriptionID } = c.req.param();
      const { planId } = c.req.valid("json");

      const [subscription] = await db
        .select()
        .from(subs)
        .where(eq(subs.id, subscriptionID));

      if (!subscription) {
        return c.json({ message: "Subscription ID not found" }, 404);
      }

      if (subscription.canceled) {
        return c.json(
          { message: "Subscription is canceled and cannot be modified" },
          400,
        );
      }

      const [updatedSubscription] = await db
        .update(subs)
        .set({ planId })
        .where(eq(subs.id, subscriptionID))
        .returning();

      return c.json({ message: "Subscription plan successfully changed" }, 200);
    },
  );
