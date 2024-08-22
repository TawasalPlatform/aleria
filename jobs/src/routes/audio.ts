import "@aleria/jobs/src/jobs";

import { transcriptAudioJob } from "@aleria/jobs/src/jobs/audio/transcript";
import { uploadObjectBuffer } from "@aleria/jobs/src/minio";
import { Hono } from "hono";
import { nanoid } from "nanoid";

const audio = new Hono();

audio.post("/", async (c) => {
  const formData = await c.req.formData();

  const audio = formData.get("audio") as Blob;
  const chatId = formData.get("chatId") as string;
  const userId = formData.get("userId") as string;
  const context = (formData.get("context") as string) || "";
  const filePath = `recordings/${chatId}/${nanoid(6)}.webm`;
  const fileName = `audio ${nanoid(6)}`;

  await uploadObjectBuffer({
    bucket: "docs",
    buffer: Buffer.from(await audio.arrayBuffer()),
    filePath: filePath,
  });

  const jobRun = await transcriptAudioJob.invoke({
    filePath,
    fileName,
    chatId,
    userId,
    context,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default audio;
