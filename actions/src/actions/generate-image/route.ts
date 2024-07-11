import { Hono } from "hono";
import { generateImage } from "./action";

export const image = new Hono();

image.post("/", async (c) => {
  const actionParams = await c.req.json();

  const result = await generateImage(actionParams);
  console.log("generating image result: ", { result });

  return c.json({ result: "ok", data: result });
});
