import { client } from "@/trigger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

import audio from "@/src/routes/audio";
import chunks from "@/src/routes/chunks";
import ingest from "@/src/routes/ingest";
import { summarize } from "@/src/routes/summarize";

import "@/src/jobs";
import "dotenv/config";

const app = new Hono();
//@ts-expect-error idk
app.use("/api/trigger", createMiddleware(client));

// somehow fix to use only local pls bc nginx on prod have same rule
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000", "https://aleria.cloud"],
    credentials: true,
  }),
);

app.get("/", (c) => {
  return c.text("Hello Hono Jobs!");
});

app.notFound((c) => {
  return c.text("Not found!");
});

app.onError((err, c) => {
  console.error(err);
  return c.text("Error!");
});

app.route("/ingest", ingest);
app.route("/chunks", chunks);
app.route("/audio", audio);
app.route("/summarize", summarize);

serve({
  port: 4444,
  fetch: app.fetch,
});
