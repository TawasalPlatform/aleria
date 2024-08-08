import { Hono } from "hono";

import "@/src/jobs";
import { ingestFilesJob } from "@/src/jobs/ingest";
import { uploadObjectFile } from "@/src/minio";
import "dotenv/config";
import workerpool from "workerpool";

const ingest = new Hono();
const pool = workerpool.pool({
  minWorkers: "max",
});

ingest.post("/", async (c) => {
  const formData = await c.req.formData();

  const userId = formData.get("userId") as string;
  const defaultPath = formData.get("defaultPath") as string;
  const files = formData.getAll("files") as File[];
  const chatId = formData.get("chatId") as string;

  try {
    await Promise.all(
      files.map(async (file) => {
        const splittedName = file.name.split("/");
        const name = splittedName.slice(-1)[0];
        const predefinedPath = defaultPath
          ? `${userId}/${defaultPath}/${file.name}`
          : `${userId}/${name}`;

        console.log(pool.stats());

        const { etag, versionId } = await pool.exec(uploadObjectFile, [
          {
            bucket: "docs",
            file,
            filePath: `${userId}/${name}`,
          },
        ]);

        console.log(pool.stats());

        const entry = { path: predefinedPath, etag, versionId, name };

        await ingestFilesJob.invoke({
          userId,
          chatId,
          files: [entry],
        });

        console.info("sent files to ingest", {
          userId,
          file,
          entry,
        });
      }),
    );

    return c.json({
      files: Array.from(files).map(({ name }) => name),
      ok: true,
    });
  } catch (error) {
    console.error("Error: sending files to ingest", { userId, error });

    return c.json({
      message: JSON.stringify(error),
      status: 500,
    });
  }
});

export default ingest;
