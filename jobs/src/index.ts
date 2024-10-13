import "@aleria/jobs/src/jobs";
import generic from "@aleria/jobs/src/routes";
import audio from "@aleria/jobs/src/routes/audio";
import images from "@aleria/jobs/src/routes/images";
import { summarize } from "@aleria/jobs/src/routes/summarize";
import { client } from "@aleria/jobs/src/trigger";
import { createLogger } from "@aleria/ws/logger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

const logger = createLogger("jobs");
const app = new Hono();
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

app.onError((err, c) => {
  console.error("global error", err);

  return c.text("internal error", 500);
});

app.route("/audio", audio);
app.route("/summarize", summarize);
app.route("/generic", generic);
app.route("/images", images);

serve(
  {
    port: 4444,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);
