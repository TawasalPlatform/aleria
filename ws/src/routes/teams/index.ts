import {
  createTeam,
  db,
  deleteMember,
  getSubByOwner,
  getUserByEmail,
  nanoid,
  Plan,
  subscriptions,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { io } from "@aleria/ws/src/index";
import { apiLogger } from "@aleria/ws/src/logger";
import getTeams from "@aleria/ws/src/routes/teams/get-teams";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import { sendReport } from "../auth/report";

const logger = apiLogger();

export const teams = new Hono()

  .route("/", getTeams)

  .post(
    "/create",
    zValidator(
      "json",
      z.object({
        name: z.string(),
      }),
    ),
    async (c) => {
      try {
        const user = c.var.user;
        const { name } = c.req.valid("json");
        const team = await createTeam(user.id, name);

        return c.json({
          status: "ok",
          team,
        });
      } catch (error) {
        logger.error("create new team error", { error });
        return c.json({ status: "error", error });
      }
    },
  )

  .delete(
    "/member",
    zValidator(
      "json",
      z.object({
        teamId: z.string(),
        userId: z.string(),
      }),
    ),
    async (c) => {
      try {
        const { teamId, userId } = c.req.valid("json");
        await deleteMember(teamId, userId);

        return c.json({
          status: "ok",
        });
      } catch (error) {
        logger.error("notification token deleting error", { error });
        return c.json({ status: "error", error });
      }
    },
  )

  .post(
    "/request-upgrade",
    zValidator(
      "json",
      z.object({
        owner: z.string().optional(),
        plan: z.custom<Plan>(),
        feature: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { owner, plan, feature } = await c.req.json();

      const instructions = `
      - one of team members of user (owner of team) has requested to upgrade to the next plan to enable a specific feature;
      - provide to the owner of team more info about this specific feature and plan overall, what other features this plan includes and etc.
      `;

      const request = `upgrade to ${plan} plan to enable ${feature}`;
      const teamOwner = await getUserByEmail(owner || "");
      const subscription = await getSubByOwner(owner);

      if (user?.email === owner && subscription) {
        const message = `${owner} of subscription ${subscription.id} requested upgrade for plan ${plan} to enable ${feature}`;
        await sendReport({
          message,
          email: owner,
        });

        await db
          .update(subscriptions)
          .set({ upgradeRequested: true })
          .where(eq(subscriptions.id, subscription.id));
      } else if (teamOwner) {
        await sendMessage({
          id: nanoid(),
          chatId: null,
          role: "upgrade_request",
          content: JSON.stringify({
            request,
            instructions,
          }),
          user: teamOwner,
        });
      }

      io.to(`user-${user.id}`).emit("upgrade_requested", { userId: user.id });

      return c.json({ message: "subscription upgrade requested" }, 200);
    },
  );
