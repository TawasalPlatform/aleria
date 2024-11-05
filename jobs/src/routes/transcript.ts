import "@aleria/jobs/src/jobs";

import { transcriptAudio } from "@aleria/jobs/src/transcript-audio-file";
import { Hono } from "hono";

const transcript = new Hono();

transcript.post("/", async (c) => {
  const formData = await c.req.formData();

  const chatId = formData.get("chatId") as string;
  const userId = formData.get("userId") as string;

  const jobRun = await transcriptAudio.invoke({
    chatId,
    userId,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default transcript;
