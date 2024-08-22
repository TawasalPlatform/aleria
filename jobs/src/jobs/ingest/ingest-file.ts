import { db, docs } from "@aleria/db";
import { createEmbedding } from "@aleria/jobs/src/jobs/ingest/embeddings";
import { parseFileJob } from "@aleria/jobs/src/jobs/ingest/parse-file";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { parseable } from "@aleria/jobs/src/lib/extensions";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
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
  version: "3.0.0",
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

      const parsedData = run.output;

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

      // const content = idsFromDatabase
      //   .map(
      //     (entry, index) =>
      //       `Content of Page ${index + 1}:\n${entry.payload.content}`,
      //   )
      //   .join("\n\n");

      // const summaryRun = await summarizeJob.invokeAndWaitForCompletion(
      //   `summarize ${fileName}`,
      //   {
      //     id,
      //     ext,
      //     content: content,
      //   },
      // );

      // if (!summaryRun.ok) {
      //   throw Error("run errored", summaryRun.error);
      // }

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
    }
  },
});
