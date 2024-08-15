import dotenv from "dotenv";
dotenv.config({ path: "../../.env" });

console.log("aaaa", process.env.TRIGGER_API_KEY);

import { client } from "@/src/trigger";
import { serve } from "@hono/node-server";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

import audio from "@/src/routes/audio";
import chunks from "@/src/routes/chunks";
import ingest from "@/src/routes/ingest";
import load_url from "@/src/routes/load-url";
import { summarize } from "@/src/routes/summarize";

import "@/src/jobs";

const app = new Hono();
//@ts-expect-error idk
app.use("/api/trigger", createMiddleware(client));

if (process.env.NODE_ENV === "develop") {
  app.use(
    "*",
    cors({
      origin: ["http://localhost:3000"],
      credentials: true,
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
app.route("/summarize-url", load_url);

serve(
  {
    port: 4444,
    fetch: app.fetch,
  },
  (info) => {
    console.info("started", { info });
  },
);
