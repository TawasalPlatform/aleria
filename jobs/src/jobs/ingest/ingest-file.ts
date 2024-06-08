import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

import MsgReader from "@kenjiuno/msgreader";

import { removeKeys } from "@/src/lib/utils";

import { summarizeJob } from "@/src/jobs/ingest/summarize";

import { insertCsvJob } from "@/src/jobs/ingest/csv";
import { createEmbedding } from "@/src/jobs/ingest/embeddings";
import { parseFileJob } from "@/src/jobs/ingest/parse-file";
import { parseable } from "@/src/lib/extensions";

import { sendEvent } from "@/src/lib/event";
import { getObjectByName } from "@/src/minio";
import path from "path";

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
      await parseFileJob.invoke(
        `parsing xlsx ${fileName} by sheets`,
        parsePayload,
      );
    }

    if (ext === ".pptx") {
      await parseFileJob.invoke(
        `parsing pptx ${fileName} by slides`,
        parsePayload,
      );
    }

    if (ext === ".pdf") {
      await parseFileJob.invoke(
        `parsing pdf ${fileName} by pages`,
        parsePayload,
      );
    }

    if (ext === ".docx") {
      await parseFileJob.invoke(
        `parsing docx ${fileName} by pages`,
        parsePayload,
      );
    }

    if (ext === ".txt" || ext === ".html" || ext === ".json") {
      await parseFileJob.invoke(`parsing ${fileName} by chunks`, parsePayload);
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
      await insertCsvJob.invoke(`inserting csv ${fileName} in clickhouse`, {
        filePath,
        fileName,
        parentId,
        id,
        userId,
      });
    }

    // await summarizeFolders.invokeAndWaitForCompletion("summarizing folders", {
    //   agentId,
    // });
  },
});
