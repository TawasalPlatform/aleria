import { Hono } from "hono";
import { generateVideo } from "./action";

export const video = new Hono();

video.post("/", async (c) => {
  const actionParams = await c.req.json();

  try {
    await generateVideo(actionParams);
  } catch (err) {
    console.error("error generating video", { err });
  }

  return c.json({ result: "ok", data: "ok" });
});
