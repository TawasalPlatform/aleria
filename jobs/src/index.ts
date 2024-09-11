import { client } from "@aleria/jobs/src/trigger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

import generic from "@aleria/jobs/src/routes";
import audio from "@aleria/jobs/src/routes/audio";
import chunks from "@aleria/jobs/src/routes/chunks";
import ingest from "@aleria/jobs/src/routes/ingest";
import { summarize } from "@aleria/jobs/src/routes/summarize";

import "@aleria/jobs/src/jobs";
import images from "@aleria/jobs/src/routes/images";

const app = new Hono();
//@ts-expect-error idk
app.use("/api/trigger", createMiddleware(client));

if (process.env.NODE_ENV === "develop") {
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

app.route("/ingest", ingest);
app.route("/chunks", chunks);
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
    console.info("started", { info });
  },
);
