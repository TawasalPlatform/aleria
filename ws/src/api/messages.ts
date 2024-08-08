import { getFeed } from "@aleria/db";
import { Hono } from "hono";
import { apiLogger } from "../logger";

const logger = apiLogger();
const messages = new Hono();

messages.get("/", async (c) => {
  try {
    const user = c.var.user;

    const messages = await getFeed(user.id);

    logger.debug("list messages", { user, messages });
    return c.json({
      messages,
      status: "ok",
    });
  } catch (e) {
    logger.error("messages list error error", { e });
    return c.json({ status: "error", e });
  }
});

export default messages;
