import { Hono } from "hono";

import {
  db,
  deactivateMembers,
  reactivateMembers,
  subscriptions as subs,
  teams,
  usersToTeams,
} from "@aleria/db";
import { zValidator } from "@hono/zod-validator";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { sendReport } from "../auth/report";

export const subscriptions = new Hono()
  .get("/:subscriptionID", async (c) => {
    const { subscriptionID } = c.req.param();

    const [subscription] = await db
      .select()
      .from(subs)
      .where(eq(subs.id, subscriptionID));

    return c.json(subscription);
  })
  .get("/:subscriptionID/resend", async (c) => {
    const { subscriptionID } = c.req.param();

    const [subscription] = await db
      .select()
      .from(subs)
      .where(eq(subs.id, subscriptionID));

    if (!subscription) {
      return c.json({ message: "Subscription ID not found" }, 404);
    }

    await db
      .update(subs)
      .set({ emailsSentCount: 0 })
      .where(eq(subs.id, subscriptionID))
      .returning();

    await fetch(
      `${process.env.NEXT_PUBLIC_JOBS_API_URL}/onboarding/send-email`,
      {
        method: "POST",
        body: JSON.stringify({
          email: subscription?.email,
          source: "own",
          isResent: true,
        }),
        headers: {
          Accept: "application/json",
        },
      },
    );

    return c.json({ message: "onboarding email resent" }, 200);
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
      const [subscription] = await db
        .insert(subs)
        .values({ email: emailAddress, planId, quantity, source: "e&" })
        .returning();

      await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/onboarding/send-email`,
        {
          method: "POST",
          body: JSON.stringify({
            email: emailAddress,
            source: "e&",
          }),
          headers: {
            Accept: "application/json",
          },
        },
      );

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

    await db
      .update(subs)
      .set({ suspended: true })
      .where(eq(subs.id, subscriptionID))
      .returning();

    await deactivateMembers(subscriptionID);

    const host = c.req.header("Host");
    await sendReport({
      message: `🔴 ${subscription.planId} subscription of ${subscription.email} with ${subscription.quantity} members has been suspended`,
      host,
    });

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

      await db
        .update(subs)
        .set({ suspended: false })
        .where(eq(subs.id, subscriptionID))
        .returning();

      await reactivateMembers(subscriptionID);

      const host = c.req.header("Host");
      await sendReport({
        message: `✅ ${subscription.planId} subscription of ${subscription.email} with ${subscription.quantity} members has been reactivated`,
        host,
      });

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

      await db
        .update(subs)
        .set({ canceled: true, cancelReason: reason })
        .where(eq(subs.id, subscriptionID))
        .returning();

      await deactivateMembers(subscriptionID);

      const host = c.req.header("Host");
      await sendReport({
        message: `🔴 ${subscription.planId} subscription of ${subscription.email} with ${subscription.quantity} members has been canceled, reason: ${reason}`,
        host,
      });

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
        await db
          .update(subs)
          .set({ quantity })
          .where(eq(subs.id, subscriptionID))
          .returning();

        const host = c.req.header("Host");
        await sendReport({
          message: `✅⬆️ ${subscription.planId} subscription of ${subscription.email} with ${subscription.quantity} members quantity has been updated to ${quantity}`,
          host,
        });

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

      await db
        .update(subs)
        .set({ planId })
        .where(eq(subs.id, subscriptionID))
        .returning();

      const host = c.req.header("Host");
      await sendReport({
        message: `✅⬆️ ${subscription.planId} subscription of ${subscription.email} with ${subscription.quantity} members has been updated to ${planId} plan`,
        host,
      });

      return c.json({ message: "Subscription plan successfully changed" }, 200);
    },
  )
  .post(
    "/:subscriptionID/email",
    zValidator(
      "json",
      z.object({
        email: z.string(),
      }),
    ),
    async (c) => {
      const { subscriptionID } = c.req.param();
      const { email } = c.req.valid("json");

      const [subscription] = await db
        .select()
        .from(subs)
        .where(eq(subs.id, subscriptionID));

      if (!subscription) {
        return c.json({ message: "Subscription ID not found" }, 404);
      }

      await db
        .update(subs)
        .set({ email, emailsSentCount: 0 })
        .where(eq(subs.id, subscriptionID))
        .returning();

      await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/onboarding/send-email`,
        {
          method: "POST",
          body: JSON.stringify({
            email,
            source: "own",
            isResent: true,
          }),
          headers: {
            Accept: "application/json",
          },
        },
      );

      const host = c.req.header("Host");
      await sendReport({
        message: `✅ ${subscription.planId} subscription of ${subscription.email} owner changed to ${email}`,
        host,
      });

      return c.json(
        { message: "subscription email successfully changed" },
        200,
      );
    },
  );
