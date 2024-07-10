import { Hono } from "hono";
import { generateVideo } from "./action";

export const video = new Hono();

video.post("/", async (c) => {
  const actionParams = await c.req.json();
  console.debug("generate-video requested with params: ", { actionParams });

  const result = await generateVideo(actionParams);
  console.error("error generating video", { result });

  return c.json({ result: "ok", data: result });
});
