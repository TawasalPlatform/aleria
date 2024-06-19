import "@/src/jobs";
import "dotenv/config";

import { uploadObjectBuffer } from "@/src/minio";
import { Hono } from "hono";
import { nanoid } from "nanoid";

const audio = new Hono();

audio.post("/", async (c) => {
  const formData = await c.req.formData();

  const audio = formData.get("audio") as Blob;
  const agentId = formData.get("agentId") as string;

  uploadObjectBuffer({
    bucket: "docs",
    buffer: Buffer.from(await audio.arrayBuffer()),
    filePath: `recordings/${agentId}/${nanoid(6)}.webm`,
  });
});

export default audio;
