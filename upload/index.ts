import { ingestCsv } from "@aleria/jobs/src/ingest-csv";
import { ingestFile } from "@aleria/jobs/src/ingest-file";
import { ingestXlsx } from "@aleria/jobs/src/ingest-xlsx";
import { uploadObjectFile, uploadObjectStream } from "@aleria/upload/src/minio";
import { createLogger } from "@aleria/ws/logger";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import path from "path";
import workerpool from "workerpool";
import audio from "./audio";

import { customAlphabet } from "nanoid";

export const nanoid = customAlphabet(
  "ABCDEGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuwxyz",
  7,
);

const logger = createLogger("upload");
const app = new Hono();
const pool = workerpool.pool({
  minWorkers: "max",
});

logger.log("pool", pool.stats());

if (process.env.NODE_ENV !== "production") {
  app.use(
    "*",
    cors({
      origin: "*",
    }),
  );
}

app.get("/", (c) => c.text("upload ok"));
app.notFound((c) => c.text("not found", 404));

app.onError((err, c) => {
  console.error("global error", err);

  return c.text("internal error", 500);
});

app.post("/", async (c) => {
  const formData = await c.req.formData();

  const userId = formData.get("userId") as string;
  const files = formData.getAll("files") as File[];
  const chatId = formData.get("chatId") as string;
  const title = formData.get("title") as string;

  console.log({ userId, chatId, files, title });

  function getFilePath(file: File, name: string, title?: string) {
    if (title) return title;
    const prepended = `${nanoid(12)}-${name}`;
    const path = file.name.split("/").slice(0, -1).join("/");

    const prependedPath = `${path}/${prepended}`;
    return prependedPath.startsWith("/")
      ? prependedPath.slice(1)
      : prependedPath;
  }

  try {
    await Promise.all(
      files.map(async (file) => {
        const splittedName = file.name.split("/");
        const name = title ? title : splittedName.slice(-1)[0];

        const filePath = getFilePath(file, name, title);

        const { etag, versionId } = await pool.exec(uploadObjectFile, [
          {
            bucket: "docs",
            file,
            filePath,
          },
        ]);
        logger.debug("pool", pool.stats());

        const entry = { path: filePath, etag, versionId, name, kind: "file" };
        const ext = path.parse(filePath).ext.toLowerCase();

        logger.info("file ready to ingest via minio", {
          userId,
          file,
          entry,
        });

        if (ext === ".xlsx" || ext === ".xls") {
          await ingestXlsx.invoke({
            userId,
            filePath,
            chatId,
            name: file.name,
          });

          return true;
        }

        if (ext === ".csv") {
          await ingestCsv.invoke({
            userId,
            filePath,
            chatId,

            name: file.name,
          });

          return true;
        }

        await ingestFile.invoke({
          userId,
          chatId,

          name: entry.name,
          filePath: entry.path,
          etag: entry.etag,
          versionId: entry.versionId,
          kind: entry.kind,
          size: file.size,
        });
      }),
    );

    return c.json({
      files: Array.from(files).map(({ name }) => name),
      ok: true,
    });
  } catch (error) {
    console.error("error sending files to ingest", { userId, error });

    return c.json({
      message: JSON.stringify(error),
      status: 500,
    });
  }
});

app.post("/attachment", async (c) => {
  const formData = await c.req.formData();
  const file = formData.get("attachment") as File;

  if (!file) {
    return c.json({ error: "file not provided" }, 400);
  }

  const filePath = `${nanoid(32)}-${file.name}`;

  await uploadObjectStream({
    bucket: "images",
    file,
    filePath,
  });

  return c.json({
    result: `${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(filePath)}`,
  });
});

app.route("/audio", audio);

serve(
  {
    port: 1111,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);
