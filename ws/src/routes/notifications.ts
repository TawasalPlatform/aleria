import { removePushToken, upsertPushToken } from "@aleria/db";
import { apiLogger } from "@aleria/ws/src/logger";
import { Hono } from "hono";

const logger = apiLogger();
export const notifications = new Hono()
  .post("/register", async (c) => {
    try {
      const user = c.var.user;

      const request = await c.req.json();
      logger.info("saving token", { request });

      const { token, deviceId, platform } = request;

      await upsertPushToken({
        userId: user.id,
        token,
        deviceId,
        platform,
      });

      return c.json({
        status: "ok",
      });
    } catch (error) {
      logger.error("notification token saving error", { error });
      return c.json({ status: "error", error });
    }
  })
  .delete("/unregister", async (c) => {
    try {
      const user = c.var.user;

      const request = await c.req.json();
      logger.info("deleting token", { request });

      const { token } = request;

      await removePushToken(request.deviceId, user.id);

      return c.json({
        status: "ok",
      });
    } catch (error) {
      logger.error("notification token deleting error", { error });
      return c.json({ status: "error", error });
    }
  });
