import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";

import { getObjectByName } from "@aleria/jobs/src/minio";

import { uploadObjectTask } from "@aleria/jobs/src/jobs/ingest/tasks/upload-object";
import unzipper from "unzipper";
import { z } from "zod";

export const unzipJob = client.defineJob({
  id: "unzip",
  name: "unzip archive from minio and upload extracted",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      path: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { path } = payload;

    const zipBuffer = await getObjectByName({
      bucket: "docs",
      objectName: path,
    });

    const nameAsFolder = path.replace(".zip", "");

    const directory = await unzipper.Open.buffer(zipBuffer);

    const parseableFiles = directory.files.filter(
      (file) => !file.path.startsWith("__MACOSX"),
    );

    const uploadedFiles = [];

    for (const file of parseableFiles) {
      const { type, buffer, path } = file;

      const finalPath = `${nameAsFolder}/${path}`;

      if (type === "File") {
        const { etag, versionId } = await uploadObjectTask(
          `upload ${path} to minio`,
          io,
          {
            bucket: "docs",
            buffer: await buffer(),
            path: finalPath,
          },
        );

        uploadedFiles.push({
          path: finalPath,
          etag,
          versionId,
          name: path.split("/").pop() || path,
        });
      }
    }

    await io.logger.debug(`parseable files from zip ${path}`, parseableFiles);
    await io.logger.debug(
      `parseable files from zip ${path} MAP PATH`,
      parseableFiles.map(({ path }) => `${nameAsFolder}/${path}`),
    );

    return { files: uploadedFiles };
  },
});
