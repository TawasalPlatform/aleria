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
import { parseCsv } from "@/src/lib/parsers/parseCsv";
import { defineParserByExt } from "@/src/lib/parsers/defineParserByExt";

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
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, ext, agentId } = payload;
    const xlsData: any = await parseExcel(filePath);

    const idsFromDatabase = await io.runTask(
      `insert in database sheets of ${fileName}`,
      async () => {
        const mapped = Object.values(xlsData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `Sheet ${index + 1} of ${fileName}`,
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
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, agentId } = payload;
    const bufferArray = fs.readFileSync(filePath);
    const pptxData = (await getTextFromPPTX(bufferArray)) || [];

    const idsFromDatabase = await io.runTask(
      `insert in database slides of ${fileName}`,
      async () => {
        const mapped = Object.values(pptxData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `Slide ${index + 1} of ${fileName}`,
            rawData: pageContent,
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
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, agentId } = payload;
    const docxData = await parseDocx(filePath);

    const idsFromDatabase = await io.runTask(
      `insert in database chunks of ${fileName}`,
      async () => {
        const mapped = Object.values(docxData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `Chunk ${index + 1} of ${fileName}`,
            rawData: pageContent,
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

    const content = `Chunk: ${fileName}.\n` + withPages.join("\n");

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
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, agentId } = payload;
    const csvData = await parseCsv(filePath);

    const idsFromDatabase = await io.runTask(
      `insert in database chunks of ${fileName}`,
      async () => {
        const mapped = Object.values(csvData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `Chunk ${index + 1} of ${fileName}`,
            rawData: pageContent,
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

    const content = `Chunk: ${fileName}.\n` + withPages.join("\n");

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
    const parsedData = await defineParserByExt(ext, filePath);
    await io.logger.debug('data payload: ', parsedData);

    const idsFromDatabase = await io.runTask(
      `insert in database pages of ${fileName}`,
      async () => {
        const mapped = Object.values(parsedData).map((pageContent, index) => {
          return {
            id: nanoid(8),
            description: `Page ${index + 1} of ${fileName}`,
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