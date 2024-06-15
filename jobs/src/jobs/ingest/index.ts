import { ingestFileJob } from "@/src/jobs/ingest/ingest-file";
import { insertDocTask } from "@/src/jobs/ingest/tasks/insert-doc";
import { unzipJob } from "@/src/jobs/ingest/unzip";
import { client } from "@/trigger";
import { db, docs } from "@aleria/db";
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
  name: "ingest files or unzip",
  version: "0.0.3",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      files: z
        .object({
          name: z.string(),
          path: z.string(),
          etag: z.string(),
          versionId: z.string().nullable(),
        })
        .array(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { userId, files } = payload;

    for (const file of files) {
      const { etag, name, path, versionId } = file;

      if (file.path.endsWith(".zip")) {
        const unzipJobRes = await unzipJob.invokeAndWaitForCompletion(
          `unzip ${name}`,
          { path },
        );

        if (unzipJobRes.ok) {
          ingestFilesJob.invoke(`ingest files from ${name}`, {
            files: unzipJobRes.output.files,
            userId,
          });
        } else {
          io.logger.error(`error unziping ${path}`, { file });
        }
      } else {
        const { id } = await insertDocTask(`insert ${name} to db`, io, {
          id: nanoid(),
          filePath: path,
          kind: "file",
          versionId,
          etag,
          name,
          userId,
        });

        const run = await ingestFileJob.invoke(`ingest file ${name}`, {
          fileName: name,
          filePath: path,
          userId,
          id,
        });

        await db.update(docs).set({ runId: run.id }).where(eq(docs.id, id));
      }
    }
  },
});
