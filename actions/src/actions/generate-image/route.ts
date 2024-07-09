import { Hono } from "hono";
import { generateImage } from "./action";

export const image = new Hono();

image.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await generateImage(actionParams);
  } catch (err) {
    console.error("error generating image: ", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});
