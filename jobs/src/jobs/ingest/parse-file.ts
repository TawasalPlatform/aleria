import { getParserByExt } from "@aleria/jobs/src/jobs/ingest/parsers/getByExt";
import { getObjectByName } from "@aleria/jobs/src/minio";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import z from "zod";

export const parseFileJob = client.defineJob({
  id: "parse-file",
  name: "parse file",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      filePath: z.string(),
      fileName: z.string(),
      parentId: z.string(),
      id: z.string(),
      userId: z.string(),
      ext: z.string(),
      chatId: z.string().nullable(),
      link: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { filePath, fileName, parentId, id, ext, userId, chatId, link } =
      payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const parsedData = await io.runTask("parse data by ext", async () => {
      return await getParserByExt(ext, file);
    });

    if (parsedData?.length) {
      return parsedData;
    }

    throw Error("no parsed data", parsedData);
  },
});
