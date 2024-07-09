import "@/src/jobs";
import "dotenv/config";

import { transcriptAudioJob } from "@/src/jobs/audio/transcript";
import { uploadObjectBuffer } from "@/src/minio";
import { Hono } from "hono";
import { nanoid } from "nanoid";

const audio = new Hono();

audio.post("/", async (c) => {
  const formData = await c.req.formData();

  const audio = formData.get("audio") as Blob;
  const agentId = formData.get("agentId") as string;
  const userId = formData.get("userId") as string;
  const context = (formData.get("context") as string) || "";
  const filePath = `recordings/${agentId}/${nanoid(6)}.webm`;
  const fileName = `audio ${nanoid(6)}`;

  await uploadObjectBuffer({
    bucket: "docs",
    buffer: Buffer.from(await audio.arrayBuffer()),
    filePath: filePath,
  });

  const jobRun = await transcriptAudioJob.invoke({
    filePath,
    fileName,
    agentId,
    userId,
    context,
  });

  return c.json({ result: "ok", data: jobRun });
});

export default audio;
