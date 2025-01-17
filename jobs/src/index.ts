import "@aleria/jobs/src/jobs";
import generic from "@aleria/jobs/src/routes";
import email from "@aleria/jobs/src/routes/email";
import images from "@aleria/jobs/src/routes/images";
import load_url from "@aleria/jobs/src/routes/load-url";
import { summarize } from "@aleria/jobs/src/routes/summarize";
import transcript from "@aleria/jobs/src/routes/transcript";
import { client } from "@aleria/jobs/src/trigger";
import { createLogger } from "@aleria/ws/logger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";

import "@aleria/jobs/src/jobs";
import { report } from "../../db/report";

const logger = createLogger("jobs");
const app = new Hono();

app.use(honoLogger());

//@ts-ignore
app.use("/api/trigger", createMiddleware(client));

if (process.env.NODE_ENV !== "production") {
  app.use(
    "*",
    cors({
      origin: "*",
    }),
  );
}

app.get("/", (c) => {
  throw new Error("test error");
  return c.text("jobs ok");
});

app.notFound((c) => {
  return c.text("not found", 404);
});

app.onError(async (err, c) => {
  logger.error("global error", err);
  await report(`jobs crashed: ${err}\npath: ${c.req.url}`);
  return c.text("internal error", 500);
});

app.route("/transcript", transcript);
app.route("/summarize", summarize);
app.route("/generic", generic);
app.route("/images", images);
app.route("/summarize-url", load_url);
app.route("/email", email);

serve(
  {
    port: 4444,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);
