import { getParserByExt } from "@aleria/jobs/src/jobs/ingest/parsers/getByExt";
import { getObjectByName } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";
import { scanPageJob } from "./scan";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "parse file",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      id: z.string(),
      ext: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, id, ext, fileName } = payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    let parsedData = await io.runTask("parse data by ext", async () => {
      return await getParserByExt(ext, file);
    });

    await io.logger.debug(`parsed data by pages: `, parsedData);

    if (ext === ".pdf") {
      await Promise.all(
        Object.keys(parsedData).map(async (pageNumber) => {
          if (parsedData[pageNumber].replace("\n", "").length < 30) {
            const scan = await scanPageJob.invokeAndWaitForCompletion(
              `scan content of file ${id} page ${pageNumber}`,
              { filePath, fileName, pageNumber },
            );

            if (!scan.ok) {
              throw Error("scan errored", scan.error);
            }
            parsedData[pageNumber] = scan.output;
          }
        }),
      );
    }

    return parsedData;
  },
});
