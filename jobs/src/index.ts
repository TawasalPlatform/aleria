import { report } from "@aleria/db";
import "@aleria/jobs/src/jobs";
import generic from "@aleria/jobs/src/routes";
import complete_workflow from "@aleria/jobs/src/routes/complete-workflow";
import email from "@aleria/jobs/src/routes/email";
import images from "@aleria/jobs/src/routes/images";
import load_url from "@aleria/jobs/src/routes/load-url";
import onboarding from "@aleria/jobs/src/routes/onboarding";
import reset_limits from "@aleria/jobs/src/routes/reset-limits";
import summarize from "@aleria/jobs/src/routes/summarize";
import transcript from "@aleria/jobs/src/routes/transcript";
import transform_csv from "@aleria/jobs/src/routes/transform-csv";
import update_email_status from "@aleria/jobs/src/routes/update-email-status";
import { client } from "@aleria/jobs/src/trigger";
import { createLogger } from "@aleria/ws/logger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";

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
app.route("/transform-csv", transform_csv);
app.route("/onboarding", onboarding);
app.route("/update-email-status", update_email_status);
app.route("/reset-limits", reset_limits);
app.route("/complete-workflow", complete_workflow);

serve(
  {
    port: 4444,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);
