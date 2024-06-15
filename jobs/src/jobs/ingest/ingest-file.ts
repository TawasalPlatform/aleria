import { insertCsvJob } from "@/src/jobs/ingest/csv";
import { createEmbedding } from "@/src/jobs/ingest/embeddings";
import { parseFileJob } from "@/src/jobs/ingest/parse-file";
import { summarizeJob } from "@/src/jobs/ingest/summarize";
import { sendEvent } from "@/src/lib/event";
import { parseable } from "@/src/lib/extensions";
import { removeKeys } from "@/src/lib/utils";
import { getObjectByName } from "@/src/minio";
import { client } from "@/trigger";
import MsgReader from "@kenjiuno/msgreader";
import { invokeTrigger } from "@trigger.dev/sdk";
import path from "path";
import z from "zod";

export const ingestFileJob = client.defineJob({
  id: "ingest-file",
  name: "ingest file",
  version: "0.2.4",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      fileName: z.string(),
      filePath: z.string(),
      userId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { id, filePath, fileName, userId } = payload;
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
      id,
      ext,
    };

    if (ext === ".xlsx" || ext === ".xls") {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing xlsx ${fileName} by sheets`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".pptx") {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing pptx ${fileName} by slides`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".pdf") {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing pdf ${fileName} by pages`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".docx") {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing docx ${fileName} by pages`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".txt" || ext === ".html" || ext === ".json") {
      const run = await parseFileJob.invokeAndWaitForCompletion(
        `parsing ${fileName} by chunks`,
        parsePayload,
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }

    if (ext === ".msg") {
      const msgFileBuffer = await getObjectByName({
        bucket: "docs",
        objectName: filePath,
      });
      const msgBuffer = new MsgReader(msgFileBuffer as unknown as ArrayBuffer);

      const msg = removeKeys(msgBuffer.getFileData(), [
        "headers",
        "compressedRtf",
      ]);

      const content = JSON.stringify(msg);

      await summarizeJob.invokeAndWaitForCompletion(`summarize ${fileName}`, {
        id,
        ext,
        content,
      });

      await createEmbedding.invokeAndWaitForCompletion(
        `create embedding for ${fileName}`,
        {
          id,
          content,
        },
      );

      await sendEvent(
        {
          event: "dataroom:summarized",
          user_id: userId,
          payload: {
            user_id: userId,
            doc_id: id,
          },
        },
        "user",
      );
    }

    if (ext === ".csv") {
      const run = await insertCsvJob.invokeAndWaitForCompletion(
        `inserting csv ${fileName} in clickhouse`,
        {
          filePath,
          fileName,
          parentId,
          id,
          userId,
        },
      );

      if (!run.ok) {
        throw Error("run errored", run.error);
      }
    }
  },
});
