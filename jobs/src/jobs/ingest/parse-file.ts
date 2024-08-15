import { createEmbedding } from "@/src/jobs/ingest/embeddings";
import { getParserByExt } from "@/src/jobs/ingest/parsers/getByExt";
import { sendEvent } from "@/src/lib/event";
import { getObjectByName } from "@/src/minio";
import { client } from "@/trigger";
import { db, docs } from "@aleria/db";
import { invokeTrigger } from "@trigger.dev/sdk";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";
import { summarizeJob } from "./summarize";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "parse file",
  version: "0.2.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      userId: z.string(),
      ext: z.string(),
      chatId: z.string().nullable(),
      link: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, ext, userId, chatId, link } =
      payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const parsedData = await getParserByExt(ext, file);

    await io.logger.debug("data payload: ", { parsedData });

    if (parsedData?.length) {
      const idsFromDatabase = await io.runTask(
        `insert in database pages of ${fileName}`,
        async () => {
          const mapped = Object.values(
            parsedData as unknown as Record<string, { pageContent: string }>, // bad ts
          ).map((pageContent, index) => {
            return {
              id: nanoid(8),
              name: `${index + 1} page of ${fileName}`,
              rawData: JSON.stringify(pageContent),
              kind: "chunk" as "chunk",
              parentDocId: parentId,
              userId,
              filePath,
              link,
            };
          });

          const inserted = await db.insert(docs).values(mapped).returning({
            id: docs.id,
            name: docs.name,
            content: docs.rawData,
          });

          const resolved = await Promise.all(inserted);

          return resolved.map(
            (
              value,
            ): { payload: { ext: string; id: string; content: string } } => ({
              // @ts-expect-error fix later
              payload: { ...value, ext: "chunk" },
            }),
          );
        },
      );

      const batches = chunk(idsFromDatabase, 25); // triggerdev's limitations

      await Promise.all(
        batches.map(async (batch, index) => {
          await createEmbedding.batchInvokeAndWaitForCompletion(
            `batch #${index} of file ${fileName} create embedding`,
            batch,
          );
        }),
      );

      const content = idsFromDatabase
        .map(
          (entry, index) =>
            `Content of Page ${index + 1}:\n${entry.payload.content}`,
        )
        .join("\n\n");

      const summaryRun = await summarizeJob.invokeAndWaitForCompletion(
        `summarize ${fileName}`,
        {
          id,
          ext,
          content: content,
        },
      );

      if (!summaryRun.ok) {
        throw Error("run errored", summaryRun.error);
      }
    }

    await io.runTask(`sending event ${fileName} processed`, async () => {
      await sendEvent(
        {
          event: "dataroom_summarized",
          payload: {
            fileName,
            userId,
            doc_id: id,
          },
        },
        "user",
      );
      if (chatId) {
        await sendEvent(
          {
            event: "dataroom_summarized",
            payload: {
              fileName,
              chatId,
              doc_id: id,
            },
          },
          "chat",
        );
      }
    });
  },
});
