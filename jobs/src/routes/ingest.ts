import { Hono } from "hono";

import { getUserDocs } from "@aleria/db";
import "@aleria/jobs/src/jobs";
import { ingestFilesJob } from "@aleria/jobs/src/jobs/ingest";
import { uploadObjectFile } from "@aleria/jobs/src/minio";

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

  const allDocs = await getUserDocs(userId);
  const processed: string[] = allDocs.map(({ filePath }) => filePath);

  try {
    await Promise.all(
      files.map(async (file) => {
        const splittedName = file.name.split("/");
        const name = splittedName.slice(-1)[0];

        const fileName = file.name.startsWith("/")
          ? file.name.slice(1)
          : file.name;
        const path = defaultPath
          ? `${userId}/${defaultPath}/${fileName}`
          : `${userId}/${fileName}`;

        console.log(pool.stats());

        const { etag, versionId } = await pool.exec(uploadObjectFile, [
          {
            bucket: "docs",
            file,
            filePath: path,
          },
        ]);

        console.log(pool.stats());

        const entry = { path, etag, versionId, name, kind: "file" };
        const segments = path.split("/").slice(1);
        let currentPath = `${userId}/`;

        for (const segment of segments) {
          currentPath += segment;
          if (path !== currentPath && !processed.includes(currentPath)) {
            const parentName = currentPath.split("/").slice(-1)[0];
            processed.push(currentPath);

            const folderEntry = {
              path: currentPath,
              kind: "folder",
              name: parentName,
              etag: "",
              versionId: versionId,
            };

            await ingestFilesJob.invoke({
              userId,
              chatId,
              files: [folderEntry],
            });
          }
          currentPath += "/";
        }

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
