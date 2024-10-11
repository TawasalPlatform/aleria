import { getParserByExt } from "@aleria/jobs/src/jobs/ingest/parsers/getByExt";
import { getObjectByName } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";
import { scanFileJob } from "./scan";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "parse file",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      id: z.string(),
      ext: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, id, ext } = payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    let parsedData = await io.runTask("parse data by ext", async () => {
      return await getParserByExt(ext, file);
    });

    if (parsedData.length === 0) {
      const scan = await scanFileJob.invokeAndWaitForCompletion(
        `scan content of file ${id}`,
        { filePath },
      );

      if (!scan.ok) {
        throw Error("scan errored", scan.error);
      }
      parsedData = scan.output;
    }

    return parsedData;
  },
});
