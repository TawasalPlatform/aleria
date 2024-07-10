import { wolframAlpha } from "@/src/actions/wolfram/action";
import { Hono } from "hono";

export const wolfram = new Hono();

wolfram.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await wolframAlpha(actionParams);
  console.error("error performing wolfram request", result);

  return c.json({ result: "ok", data: result });
});
