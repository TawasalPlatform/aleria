import { Hono } from "hono";
import { searchOnline } from "./action";

export const search = new Hono();

search.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await searchOnline(actionParams);
  console.error("error searching online", { result });

  return c.json({ result: "ok", data: result });
});
