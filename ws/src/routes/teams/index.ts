import { createTeam, deleteMember } from "@aleria/db";
import { apiLogger } from "@aleria/ws/src/logger";
import getTeams from "@aleria/ws/src/routes/teams/get-teams";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";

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
  );
