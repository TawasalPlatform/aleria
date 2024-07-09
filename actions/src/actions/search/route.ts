import { Hono } from "hono";
import { searchOnline } from "./action";

export const search = new Hono();

search.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await searchOnline(actionParams);
  } catch (err) {
    console.error("error searching online", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});
