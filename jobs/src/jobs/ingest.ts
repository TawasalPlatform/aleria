import { eq } from "drizzle-orm";
import fs from "fs";
import { mkdir } from "fs/promises";
import path from "path";

import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import unzipper from "unzipper";
import z from "zod";

import MsgReader from "@kenjiuno/msgreader";

import { TreeNode, createTree, removeKeys } from "@/src/lib/utils";

import { summarizeJob } from "@/src/jobs/llm";
import { db, docs, docsToAgents } from "@aleria/drizzle";

import { insertCsvJob } from "@/src/jobs/csv";
import { createEmbedding } from "@/src/jobs/embeddings";
import { parseFileJob } from "@/src/jobs/parsers";

import { customAlphabet } from "nanoid";
const nanoid = customAlphabet("1234567890abcdef", 10);

async function addDocsToDb(
  agentId: string,
  node: TreeNode | { [key: string]: TreeNode },
  outputDir: string,
  parentDocId?: null | string,
  ext?: string | null,
): Promise<string[]> {
  const entries =
    "children" in node && node.children
      ? Object.entries(node.children)
      : Object.entries(node);

  const docIds = await Promise.all(
    entries.map(async ([name, value]) => {
      if (typeof value !== "object" || value === null) return [];

      const kind = value.isFile ? "file" : "folder";
      const filePath = `${outputDir}/${value.path}`;

      const [{ id }] = await db
        .insert(docs)
        .values({
          id: nanoid(),
          description: name,
          kind,
          parentDocId,
          filePath,
        })
        .returning({ id: docs.id });

      if (kind === "file") {
        await db
          .update(docs)
          .set({
            runId: (
              await ingestFile.invoke(name + id, { id, filePath, agentId })
            ).id,
          })
          .where(eq(docs.id, id))
          .returning({ id: docs.id, runId: docs.runId });
      }

      await db.insert(docsToAgents).values({
        agentId,
        docId: id,
      });

      const childIds = value.isFile
        ? []
        : await addDocsToDb(agentId, value, outputDir, id, ext);

      return [id, ...childIds];
    }),
  );

  console.log({ docIds });

  return docIds.flat();
}

const parseable = [
  ".msg",
  ".xlsx",
  ".xls",
  ".pptx",
  ".pdf",
  ".csv",
  ".txt",
  ".json",
  ".html",
  ".docx",
];

export const ingestFile = client.defineJob({
  id: "ingest-file",
  name: "Ingest file",
  version: "0.2.4",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      filePath: z.string(),
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { id, filePath, agentId } = payload;
    const { name: fileName } = path.parse(filePath);
    const parentId = id;

    const ext = path.parse(filePath).ext.toLowerCase();
    await io.logger.debug("payload & ext", { payload, ext });

    if (!parseable.includes(ext)) {
      throw Error("we can process only " + parseable.join(", "));
    }

    if (ext === ".xlsx" || ext === ".xls") {
      await parseFileJob.invoke(`parsing xlsx ${fileName} by sheets`, {
        filePath,
        fileName,
        parentId,
        id,
        ext,
        agentId,
      });
    }

    if (ext === ".pptx") {
      await parseFileJob.invoke(`parsing pptx ${fileName} by slides`, {
        filePath,
        fileName,
        parentId,
        id,
        ext,
        agentId,
      });
    }

    if (ext === ".pdf") {
      await parseFileJob.invoke(`parsing pdf ${fileName} by pages`, {
        filePath,
        fileName,
        parentId,
        id,
        ext,
        agentId,
      });
    }

    if (ext === ".docx") {
      await parseFileJob.invoke(`parsing docx ${fileName} by pages`, {
        filePath,
        fileName,
        parentId,
        id,
        ext,
        agentId,
      });
    }

    if (ext === ".msg") {
      const msgFileBuffer = fs.readFileSync(filePath);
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
    }

    if (ext === ".csv") {
      await insertCsvJob.invoke(`inserting csv ${fileName} in clickhouse`, {
        filePath,
        fileName,
        parentId,
        id,
      });
    }

    // await summarizeFolders.invokeAndWaitForCompletion("summarizing folders", {
    //   agentId,
    // });
  },
});

export const ingestJob = client.defineJob({
  id: "upload-files",
  name: "Upload files for ingest",
  version: "0.2.6",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      agentId: z.string(),
      filePaths: z
        .object({
          name: z.string(),
          path: z.string(),
        })
        .array(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);
    const { agentId, userId, filePaths } = payload;

    const outputDir = path.join(
      process.cwd(),
      `public/docs/${userId}/${agentId}/extracted`,
    );

    for (const file of filePaths) {
      // maybe better check by meta?
      if (!file.path.endsWith(".zip")) {
        await io.runTask(`copying ${file.name}`, async () => {
          const finalPath = `${outputDir}/${file.name}`;

          const ext = path.parse(finalPath).ext.toLowerCase();

          const { dir } = path.parse(finalPath);
          await mkdir(dir, { recursive: true });

          fs.copyFileSync(file.path, finalPath);

          await io.runTask(`save to db ${file.name}`, async () => {
            const docIds = await addDocsToDb(
              agentId,
              { [file.name]: { isFile: true, path: file.name } },
              outputDir,
              null,
              ext,
            );

            return { docIds };
          });

          return { finalPath };
        });
      }

      if (file.path.endsWith(".zip")) {
        await io.runTask(`unzip ${file.name}`, async () => {
          await io.logger.debug(`file ${file.name}`, file);

          const dirBuffer = fs.readFileSync(file.path);
          const directory = await unzipper.Open.buffer(dirBuffer);
          const parseableFiles = directory.files.filter(
            (file) => !file.path.startsWith("__MACOSX"),
          );
          await io.logger.debug("cleaned directory", parseableFiles);
          const tree = createTree(
            parseableFiles.map(({ path }) => `${file.name}/${path}`),
          );

          await io.logger.debug("tree", tree);

          await Promise.all(
            parseableFiles.map(async (entry) => {
              await io.runTask(`write ${file.name}/${entry.path}`, async () => {
                await io.logger.debug("zip entry", entry);

                const finalPath = `${outputDir}/${file.name}/${entry.path}`;

                const { dir } = path.parse(finalPath);
                await mkdir(dir, { recursive: true });
                if (entry.type === "File") {
                  entry.stream().pipe(fs.createWriteStream(finalPath));
                }
              });
            }),
          );

          await io.runTask(`save to db ${file.name}`, async () => {
            const docIds = await addDocsToDb(agentId, tree, outputDir);

            await io.logger.debug("docIds", docIds);
          });
        });
      }
    }
  },
});
