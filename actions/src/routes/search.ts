import { Hono } from "hono";

const search = new Hono();

search.post("/", async (c) => {
  return c.json({ result: "ok", data: "" });
});

export default search;
