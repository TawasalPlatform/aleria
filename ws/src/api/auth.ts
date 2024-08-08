import { attemptAuth } from "@aleria/db";
import { Hono } from "hono";
import { wsLogger } from "../logger";

const logger = wsLogger();
const auth = new Hono();

auth.post("/login", async (c) => {
  try {
    const body = await c.req.json();

    logger.debug("login attempt", {
      body,
      h: c.req.raw.headers,
    });
    const res = await attemptAuth(
      body.email?.toLowerCase(),
      body.password,
      c.req.header("x-forwarded-for") || "0.0.0.0",
      c.req.header("user-chat") || "",
    );
    logger.debug("login result", { body, res });

    return c.json({
      status: "logged in",
      accessToken: res.accessToken?.token,
      user: res.user,
      error: res.error,
    });
  } catch (e) {
    logger.error("login error", { e });
    return c.json({ status: "error", e });
  }
});

export default auth;
