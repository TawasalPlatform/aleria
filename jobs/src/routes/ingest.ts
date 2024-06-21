import { Hono } from "hono";

import { ingestFilesJob } from "@/src/jobs/ingest";
import { uploadObjectBuffer } from "@/src/minio";

import "@/src/jobs";
import "dotenv/config";

const ingest = new Hono();

ingest.post("/", async (c) => {
  const formData = await c.req.formData();

  const userId = formData.get("userId") as string;
  const files = formData.getAll("files") as File[];

  const uploadedFiles = [];

  try {
    for (const file of files) {
      const splittedName = file.name.split("/");
      const name = splittedName.slice(-1)[0];
      const path = `${userId}/${file.name}`;

      const { etag, versionId } = await uploadObjectBuffer({
        bucket: "docs",
        buffer: Buffer.from(await file.arrayBuffer()),
        filePath: path,
      });

      uploadedFiles.push({ path, etag, versionId, name });
    }

    const jobRun = await ingestFilesJob.invoke({
      userId,
      files: uploadedFiles,
    });

    console.info("Sent files to ingest", {
      userId,
      files: files.map(({ name }) => name).join("; "),
    });

    return c.json({ result: "ok", data: jobRun });
  } catch (error) {
    console.error("Error: sending files to ingest", { userId, error });

    return c.json({
      Message: JSON.stringify(error),
      status: 500,
    });
  }
});

export default ingest;
