import { client } from "@/trigger";
import { createMiddleware } from "@trigger.dev/hono";
import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { cors } from "hono/cors";

import { ingestJob } from "@/src/jobs/ingest";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

import "@/src/jobs";
import "dotenv/config";

const app = new Hono();

app.use("/api/trigger", createMiddleware(client));

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.post("/ingest/:agent", async (c) => {
  const agentId = c.req.param("agent");

  const formData = await c.req.formData();
  const files = formData.getAll("files") as File[];
  const fileNames = formData.getAll("fileNames") as string[];
  const filesWithNames = files.map((file, index) => {
    return new File([file], fileNames[index], {type: file.type});
  })
  const userId = formData.get("userId") as string;

  console.log("Ingest post", { userId, agentId, fileNames });

  const filePaths = [];

  try {
    for (const file of filesWithNames) {
      console.log("Preparing file to ingest", { file });
      const buffer = Buffer.from(await file.arrayBuffer());

      const fileDir = path.join(
        process.cwd(),
        `/public/docs/${userId}/${agentId}`,
      );
      await mkdir(fileDir, { recursive: true });

      const filePath = `${fileDir}/${file.name}`;
      await writeFile(filePath, buffer);

      filePaths.push({ name: file.name, path: filePath });
    }

    console.log("Sending files to ingest", { agentId, userId, filePaths });

    const jobRun = await ingestJob.invoke({
      agentId,
      userId,
      filePaths,
    });

    return c.json({ result: "ok", data: jobRun });
  } catch (error) {
    console.error("Sending files to ingest", { agentId, userId, error });

    return c.json({
      Message: error,
      status: 500,
    });
  }
});

app.use("/public/*", serveStatic({ root: "../public" }));

app.use(
  "/*",
  cors({
    origin: "localhost",
    credentials: true,
  }),
);
// Next up handling head errors
app.notFound((c) => {
  return c.text("Not found!");
});

app.onError((err, c) => {
  console.error(err);
  return c.text("Error!");
});

export default {
  port: 4444,
  fetch: app.fetch,
};
