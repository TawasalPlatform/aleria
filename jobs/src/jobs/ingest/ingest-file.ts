import { insertCsvJob } from "@/src/jobs/ingest/csv";
import { parseFileJob } from "@/src/jobs/ingest/parse-file";
import { insertSqlJob } from "@/src/jobs/ingest/sql";
import { parseable } from "@/src/lib/extensions";
import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import path from "path";
import z from "zod";

const parseJobExts = [
  ".xlsx",
  ".xls",
  ".pptx",
  ".pdf",
  ".docx",
  ".doc",
  ".txt",
  ".html",
  ".json",
  ".msg",
];

export const ingestFileJob = client.defineJob({
  id: "ingest-file",
  name: "ingest file",
  version: "0.3.0",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      fileName: z.string(),
      filePath: z.string(),
      userId: z.string(),
      chatId: z.string().nullable(),
      link: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { id, filePath, fileName, userId, chatId, link } = payload;
    const parentId = id;

    const ext = path.parse(filePath).ext.toLowerCase();
    await io.logger.debug("payload & ext", { payload, ext });

    if (!parseable.includes(ext)) {
      throw Error("we can process only " + parseable.join(", "));
    }

    const parsePayload = {
      filePath,
      userId,
      fileName,
      parentId,
      chatId,
      id,
      link,
    };

    if (parseJobExts.includes(ext)) {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing ${fileName}`,
        { ...parsePayload, ext, chatId },
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".sql") {
      const run = await insertSqlJob.invokeAndWaitForCompletion(
        `inserting sql ${fileName} in clickhouse`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".csv") {
      const run = await insertCsvJob.invokeAndWaitForCompletion(
        `inserting csv ${fileName} in clickhouse`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }
  },
});
