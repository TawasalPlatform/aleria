import { Hono } from "hono";

import "dotenv/config";

import { chart } from "@/src/actions/chart/route";
import { email } from "@/src/actions/email/route";
import { image } from "@/src/actions/generate-image/route";
import { video } from "@/src/actions/generate-video/route";
import { url } from "@/src/actions/load-url/route";
import { retrieve } from "@/src/actions/retrieve/route";
import { search } from "@/src/actions/search/route";
import { sql } from "@/src/actions/sql-query/route";
import { wolfram } from "@/src/actions/wolfram/route";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.get("/", (c) => {
  return c.text("Hello Hono Actions!");
});

app.notFound((c) => {
  return c.text("Not found!");
});

app.onError((err, c) => {
  console.error(err);
  return c.text("Error!");
});

app.route("/search", search);
app.route("/generate_image", image);
app.route("/generate_video", video);
app.route("/retrieve", retrieve);
app.route("/load_url", url);
app.route("/send_email", email);
app.route("/wolfram", wolfram);
app.route("/sql_query", sql);
app.route("/generate_chart", chart);

serve({
  port: 4446,
  fetch: app.fetch,
});
