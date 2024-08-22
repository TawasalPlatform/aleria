import { chats, db, docs } from "@aleria/db";
import { ingestFileJob } from "@aleria/jobs/src/jobs/ingest/ingest-file";
import { insertDocTask } from "@aleria/jobs/src/jobs/ingest/tasks/insert-doc";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { customAlphabet } from "nanoid";

import { eq } from "drizzle-orm";
import z from "zod";

const nanoid = customAlphabet(
  "ABCDEGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuwxyz",
  7,
);

export const ingestFilesJob = client.defineJob({
  id: "ingest-files",
  name: "ingest multiple files",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      chatId: z.string().nullable(),
      files: z
        .object({
          name: z.string(),
          path: z.string(),
          etag: z.string(),
          versionId: z.string().nullable(),
          kind: z.string(),
        })
        .array(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { userId, chatId, files } = payload;

    for (const file of files) {
      const { etag, name, path, versionId, kind } = file;

      const { id } = await insertDocTask(
        `insert ${name} to db`,
        io,
        {
          id: nanoid(),
          filePath: path,
          kind: kind as any,
          versionId,
          etag,
          name,
          userId,
          link: path,
        },
        chatId,
      );

      if (kind === "folder") {
        await db.insert(chats).values({
          id,
          name: "dataroom folder",
          kind: "dataroom",
          userId,
        });
      }

      if (kind === "file") {
        const run = await ingestFileJob.invoke(`ingest file ${name}`, {
          fileName: name,
          filePath: path,
          userId,
          chatId,
          id,
          link: path,
        });

        await db.update(docs).set({ runId: run.id }).where(eq(docs.id, id));
      }
    }
  },
});
