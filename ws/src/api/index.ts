import { getToken } from "@aleria/db";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { apiLogger } from "../logger";
import auth from "./auth";
import messages from "./messages";

const logger = apiLogger();

const api = new Hono();

api.route("/auth", auth);

const authorized = new Hono();

authorized.use(
  "/*",
  bearerAuth({
    verifyToken: async (token, c) => {
      console.log("verifying token", { token });
      const accessToken = await getToken(token);

      if (!accessToken?.access_tokens) {
        logger.error("cant find token", { token });
        return false;
      }

      if (!accessToken?.access_tokens?.active) {
        logger.error("token is not active", { token });
        return false;
      }

      const user = accessToken.users;
      c.set("user", user);
      logger.info("authorized", { user, path: c.req.path });
      return true;
    },
  }),
);

authorized.route("/messages", messages);
authorized.route("/collab", messages);

api.route("/", authorized);

api.onError((e, c) => {
  logger.error("api error", { e });
  return c.json({ status: "error", error: e.message }, 500);
});

export default api;
