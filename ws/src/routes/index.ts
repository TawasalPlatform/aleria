import { UserWithRoles } from "@aleria/db";
import { auth } from "@aleria/ws/src/routes/auth";
import { validateSessionToken } from "@aleria/ws/src/routes/auth/session";
import { calendar } from "@aleria/ws/src/routes/calendar";
import { chats } from "@aleria/ws/src/routes/chats";
import { docs } from "@aleria/ws/src/routes/docs";
import { messages } from "@aleria/ws/src/routes/messages";
import { notifications } from "@aleria/ws/src/routes/notifications";
import { subscriptions } from "@aleria/ws/src/routes/subscriptions";
import { teams } from "@aleria/ws/src/routes/teams";
import { users } from "@aleria/ws/src/routes/users";
import { workflows } from "@aleria/ws/src/routes/workflows";
import x from "@aleria/ws/src/routes/x";
import { HttpBindings } from "@hono/node-server/.";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import { getCookie } from "hono/cookie";
import { logger } from "hono/logger";

declare module "hono" {
  interface ContextVariableMap {
    user: UserWithRoles;
    bindings: HttpBindings;
  }
}

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(async (c, next) => {
  c.set("bindings", c.env);
  await next();
});

app.use(logger());

app.use(
  "/etisalat/v1/*",
  bearerAuth({
    token: process.env.ETISALAT_API_KEY!,
    noAuthenticationHeaderMessage: { message: "API Key missing" },
    invalidAuthenticationHeaderMessage: { message: "wrong API Key" },
    invalidTokenMessage: { message: "wrong API Key" },
    prefix: "",
  }),
);

const publicRoutes = new Set(["/", "/send-event-chat", "/send-event-user"]);

app.use("/*", async (c, next) => {
  if (
    publicRoutes.has(c.req.path) ||
    c.req.path.startsWith("/etisalat/v1") ||
    c.req.path.startsWith("/auth")
  ) {
    return await next();
  }

  if (c.req.header("Cookie")) {
    const token = getCookie(c, "session");

    if (token) {
      const result = await validateSessionToken(token);

      if (result.user && result.session) {
        const { password, ...user } = result.user as UserWithRoles & {
          password: string;
        };
        c.set("user", user);

        return await next();
      }
    }
  }

  const bearer = bearerAuth({
    verifyToken: async (token, c) => {
      const result = await validateSessionToken(token);

      if (result.user && result.session) {
        const { password, ...user } = result.user as UserWithRoles & {
          password: string;
        };
        c.set("user", user);

        return true;
      }

      return false;
    },
  });
  return await bearer(c, next);
});

const emailsvalidation = new Hono().post("/emails/validate", async (c) =>
  c.json({ used: false }),
);

export const routes = app
  .route("/auth", auth)
  .route("/messages", messages)
  .route("/chats", chats)
  .route("/workflows", workflows)
  .route("/calendar", calendar)
  .route("/docs", docs)
  .route("/users", users)
  .route("/notifications", notifications)
  .route("/teams", teams)
  .route("/subscriptions", subscriptions)
  .route("/x", x)

  .route("/etisalat/v1/subscriptions", subscriptions)
  .route("/etisalat/v1", emailsvalidation);

export type RoutesType = typeof routes;
