import { createEmbedding } from "@/src/jobs/ingest/embeddings";
import { summarizeJob } from "@/src/jobs/ingest/summarize";
import { sendEvent } from "@/src/lib/event";
import { getParserByExt } from "@/src/lib/parsers/getByExt";
import { getObjectByName } from "@/src/minio";
import { client } from "@/trigger";
import { db, docs } from "@aleria/db";
import { invokeTrigger } from "@trigger.dev/sdk";
import { chunk, flatten } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "parse files",
  version: "0.1.5",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      userId: z.string(),
      ext: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, ext, userId } = payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const parsedData = await getParserByExt(ext, file);

    await io.logger.debug("data payload: ", { parsedData });

    const idsFromDatabase = await io.runTask(
      `insert in database pages of ${fileName}`,
      async () => {
        const mapped = Object.values(
          parsedData as unknown as Record<string, { pageContent: string }>, // bad ts
        ).map(({ pageContent }, index) => {
          return {
            id: nanoid(8),
            name: `${index + 1} page of ${fileName}`,
            rawData: JSON.stringify(pageContent),
            kind: "chunk" as "chunk",
            parentDocId: parentId,
            userId,
            filePath,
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

    const outputsByBatch = batches.map(async (batch, index) => {
      const runs = await summarizeJob.batchInvokeAndWaitForCompletion(
        `batch #${index} of file ${fileName} summarizing`,
        batch,
      );

      await createEmbedding.batchInvokeAndWaitForCompletion(
        `batch #${index} of file ${fileName} create embedding`,
        batch,
      );

      // @ts-expect-error idk somehow it can find .output in RunNotification https://trigger.dev/docs/sdk/run-notification#properties
      return runs.map((run) => run.output);
    });

    const outputsFromBatches = flatten(outputsByBatch);
    const resolvedOutputs = await Promise.all(outputsFromBatches);
    const withPages = resolvedOutputs.map(
      (output, index) => `Page ${index}: ${output}`,
    );

    const content = `Page: ${fileName}.\n` + withPages.join("\n");

    await summarizeJob.invokeAndWaitForCompletion(`summarize ${fileName}`, {
      id,
      ext: ".csv",
      content: content,
    });

    await createEmbedding.invokeAndWaitForCompletion(
      `create embedding for ${fileName}`,
      {
        id,
        content,
      },
    );
    await io.runTask(`sending event ${fileName} processed`, async () => {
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
    });
  },
});

// export const parseCsvJob = client.defineJob({
//   id: "parse-csv",
//   name: "Parse csv files",
//   version: "0.1.1",
//   trigger: invokeTrigger({
//     schema: z.object({
//       filePath: z.string(),
//       fileName: z.string(),
//       parentId: z.string(),
//       id: z.string(),
//     }),
//   }),
//   run: async (payload, io) => {
//     const { filePath, fileName, parentId, id } = payload;
//     const csvData = c.readFile(filePath, "utf8");
//     const pages = chunk(csvData.split("\n"), 256);

//     const csvContentByPages = pages.map((value) => {
//       const pageId = nanoid(8);

//       return {
//         payload: {
//           id: pageId,
//           content: JSON.stringify(value),
//           ext: "chunk",
//         },
//       };
//     });

//     await io.runTask(`insert in database chunks of ${fileName}`, async () => {
//       const results = csvContentByPages.map(async ({ payload }, index) => {
//         return db
//           .insert(docs)
//           .values({
//             id: payload.id,
//             name: `${fileName}, chunk ${index}`,
//             rawData: payload.content,
//             kind: "file",
//             parentDocId: parentId,
//             filePath,
//           })
//           .returning({ id: docs.id, name: docs.name });
//       });

//       return await Promise.all(results);
//     });

//     const batches = chunk(csvContentByPages, 25); // triggerdev's limitations

//     batches.map(async (batch, index) => {
//       await createEmbedding.batchInvokeAndWaitForCompletion(
//         `batch #${index} of file ${fileName} create embedding`,
//         batch,
//       );
//     });

//     await createEmbedding.invokeAndWaitForCompletion(
//       `create embedding for ${fileName}`,
//       {
//         id,
//         content: JSON.stringify(csvData),
//       },
//     );
//   },
// });
