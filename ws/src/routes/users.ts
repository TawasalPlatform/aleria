import {
  deleteAccount,
  getUserSettings,
  getUserSubscription,
  initUserSettings,
  updateUserSettings,
  UserSettings,
} from "@aleria/db";
import { apiLogger } from "@aleria/ws/src/logger";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";

const logger = apiLogger();

export const users = new Hono()
  .get("/me", async (c) => {
    const user = c.var.user;
    return c.json({ status: "ok", user: { ...user, password: undefined } });
  })
  .post("/settings", async (c) => {
    const user = c.var.user;
    const settings = await initUserSettings(user.id);
    logger.debug("init user settings", { user });

    return c.json({ status: "ok", settings });
  })
  .get("/settings", async (c) => {
    const user = c.var.user;
    const settings = await getUserSettings(user?.id);
    logger.debug("get user settings", { user });

    return c.json({ status: "ok", settings }, 200);
  })
  .get("/subscription", async (c) => {
    const user = c.var.user;
    const subscription = await getUserSubscription(user?.id);
    logger.debug("get user subcription", { user });

    return c.json({ status: "ok", subscription });
  })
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
