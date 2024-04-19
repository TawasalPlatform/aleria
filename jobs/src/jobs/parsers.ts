import { createEmbedding } from "@/src/jobs/embeddings";
import { summarizeJob } from "@/src/jobs/llm";
import { parseDocx } from "@/src/lib/parsers/parseDocx";
import { parseExcel } from "@/src/lib/parsers/parseExcel";
import { parsePdfFile } from "@/src/lib/parsers/parsePdf";
import { getTextFromPPTX } from "@/src/lib/parsers/parsePptx";
import { client } from "@/trigger";
import { db, docs, docsToAgents } from "@aleria/drizzle";
import { invokeTrigger } from "@trigger.dev/sdk";
import fs from "fs";
import { chunk, flatten } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";

export const parsePdfJob = client.defineJob({
  id: "parse-pdf",
  name: "Parse pdf",
  version: "0.1.11",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, agentId } = payload;
    const parsedPdf = await parsePdfFile(filePath);

    const idsFromDatabase = await io.runTask(
      `insert in database pages of ${fileName}`,
      async () => {
        const mapped = Object.values(parsedPdf).map(
          ({ pageContent }, index) => {
            return {
              id: nanoid(8),
              description: `Page ${index + 1} of ${fileName}`,
              rawData: pageContent,
              kind: "chunk",
              parentDocId: parentId,
              filePath,
            };
          },
        );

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
      await createEmbedding.batchInvokeAndWaitForCompletion(
        `batch #${index} of file ${fileName} create embedding`,
        batch,
      );

      const runs = await summarizeJob.batchInvokeAndWaitForCompletion(
        `batch #${index} of file ${fileName} summarizing`,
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

    const content = `File: ${fileName}.\n` + withPages.join("\n");

    await createEmbedding.invokeAndWaitForCompletion(
      `create embedding for ${fileName}`,
      {
        id,
        content,
      },
    );

    await summarizeJob.invokeAndWaitForCompletion(`summarize ${fileName}`, {
      id,
      ext: ".pdf",
      content: content,
    });
  },
});

export const parseXlsxJob = client.defineJob({
  id: "parse-xlsx",
  name: "Parse xlsx/xls files",
  version: "0.1.1",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      ext: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, ext } = payload;
    const xlsData: any = await parseExcel(filePath);

    const xlsContentsBySheets = Object.values(xlsData).map((value) => {
      const pageId = nanoid(8);

      return {
        payload: {
          id: pageId,
          content: JSON.stringify(value),
          ext: "chunk",
        },
      };
    });

    await io.runTask(`insert in database sheets of ${fileName}`, async () => {
      const results = xlsContentsBySheets.map(async ({ payload }, index) => {
        return db
          .insert(docs)
          .values({
            id: payload.id,
            description: `${fileName}, sheet ${index}`,
            rawData: payload.content,
            kind: "file",
            parentDocId: parentId,
            filePath,
          })
          .returning({ id: docs.id, description: docs.description });
      });

      return await Promise.all(results);
    });

    const batches = chunk(xlsContentsBySheets, 25); // triggerdev's limitations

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
      (output, index) => `Sheet ${index}: ${output}`,
    );

    const content = `File: ${fileName}.\n` + withPages.join("\n");

    await summarizeJob.invokeAndWaitForCompletion(`summarize ${fileName}`, {
      id,
      ext,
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

export const parsePptxJob = client.defineJob({
  id: "parse-pptx",
  name: "Parse pptx files",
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
    const bufferArray = fs.readFileSync(filePath);
    const pptxData = (await getTextFromPPTX(bufferArray)) || [];

    const pptxContentsBySlides = pptxData.map((value) => {
      const pageId = nanoid(8);

      return {
        payload: {
          id: pageId,
          content: JSON.stringify(value),
          ext: "chunk",
        },
      };
    });

    await io.runTask(`insert in database slides of ${fileName}`, async () => {
      const results = pptxContentsBySlides.map(async ({ payload }, index) => {
        return db
          .insert(docs)
          .values({
            id: payload.id,
            description: `${fileName}, slide ${index}`,
            rawData: payload.content,
            kind: "file",
            parentDocId: parentId,
            filePath,
          })
          .returning({ id: docs.id, description: docs.description });
      });

      return await Promise.all(results);
    });

    const batches = chunk(pptxContentsBySlides, 25); // triggerdev's limitations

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
      (output, index) => `Slide ${index}: ${output}`,
    );

    const content = `File: ${fileName}.\n` + withPages.join("\n");

    await summarizeJob.invokeAndWaitForCompletion(`summarize ${fileName}`, {
      id,
      ext: ".pptx",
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

export const parseDocxJob = client.defineJob({
  id: "parse-docx",
  name: "Parse docx files",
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
    const docxData = await parseDocx(filePath);

    const docxContentByPages = docxData.map((value) => {
      const pageId = nanoid(8);

      return {
        payload: {
          id: pageId,
          content: JSON.stringify(value),
          ext: "chunk",
        },
      };
    });

    await io.runTask(`insert in database pages of ${fileName}`, async () => {
      const results = docxContentByPages.map(async ({ payload }, index) => {
        return db
          .insert(docs)
          .values({
            id: payload.id,
            description: `${fileName}, page ${index}`,
            rawData: payload.content,
            kind: "file",
            parentDocId: parentId,
            filePath,
          })
          .returning({ id: docs.id, description: docs.description });
      });

      return await Promise.all(results);
    });

    const batches = chunk(docxContentByPages, 25); // triggerdev's limitations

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
      ext: ".docx",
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
    const pages = chunk(csvData.split("\n"), 1024);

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
