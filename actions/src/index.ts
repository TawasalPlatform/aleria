import { Hono } from "hono";

import "dotenv/config";

import search from "@/src/routes/search";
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

serve({
  port: 4446,
  fetch: app.fetch,
});
