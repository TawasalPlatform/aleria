import { createEmbedding } from "@/src/jobs/embeddings";
import { summarizeJob } from "@/src/jobs/llm";
import { getParserByExt } from "@/src/lib/parsers/getByExt";
import { client } from "@/trigger";
import { db, docs, docsToAgents } from "@aleria/drizzle";
import { invokeTrigger } from "@trigger.dev/sdk";
import fs from "fs";
import { chunk, flatten } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "Parse files",
  version: "0.1.1",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      ext: z.string(),
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, agentId, ext } = payload;
    const parsedData = await getParserByExt(ext, filePath);
    await io.logger.debug("data payload: ", parsedData);

    const idsFromDatabase = await io.runTask(
      `insert in database pages of ${fileName}`,
      async () => {
        const mapped = Object.values(parsedData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `${index + 1} page of ${fileName}`,
            rawData: JSON.stringify(pageContent),
            kind: "chunk",
            parentDocId: parentId,
            filePath,
          };
        });

        const inserted = await db.insert(docs).values(mapped).returning({
          id: docs.id,
          description: docs.description,
          content: docs.rawData,
        });

        await db.insert(docsToAgents).values(
          inserted.map((row) => ({
            agentId,
            docId: row.id,
          })),
        );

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
  },
});

export const parseCsvJob = client.defineJob({
  id: "parse-csv",
  name: "Parse csv files",
  version: "0.1.1",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id } = payload;
    const csvData = fs.readFileSync(filePath, "utf8");
    const pages = chunk(csvData.split("\n"), 256);

    const csvContentByPages = pages.map((value) => {
      const pageId = nanoid(8);

      return {
        payload: {
          id: pageId,
          content: JSON.stringify(value),
          ext: "chunk",
        },
      };
    });

    await io.runTask(`insert in database chunks of ${fileName}`, async () => {
      const results = csvContentByPages.map(async ({ payload }, index) => {
        return db
          .insert(docs)
          .values({
            id: payload.id,
            description: `${fileName}, chunk ${index}`,
            rawData: payload.content,
            kind: "file",
            parentDocId: parentId,
            filePath,
          })
          .returning({ id: docs.id, description: docs.description });
      });

      return await Promise.all(results);
    });

    const batches = chunk(csvContentByPages, 25); // triggerdev's limitations

    batches.map(async (batch, index) => {
      await createEmbedding.batchInvokeAndWaitForCompletion(
        `batch #${index} of file ${fileName} create embedding`,
        batch,
      );
    });

    await createEmbedding.invokeAndWaitForCompletion(
      `create embedding for ${fileName}`,
      {
        id,
        content: JSON.stringify(csvData),
      },
    );
  },
});
