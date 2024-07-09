import { wolframAlpha } from "@/src/actions/wolfram/action";
import { Hono } from "hono";

export const wolfram = new Hono();

wolfram.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await wolframAlpha(actionParams);
  } catch (err) {
    console.error("error performing wolfram request", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});
