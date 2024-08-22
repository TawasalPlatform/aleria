import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { copyObjectByName } from "@aleria/jobs/src/minio";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export const copy_file = createAction({
  name: "copy_file",
  prompt: `Use this function to copy file in dataroom`,

  schema: {
    docId: "file id",
    target: "target directory name",
  },

  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    logger.log("copy_file payload: ", { params });

    const doc = await db.query.docs.findFirst({
      where: eq(docs.id, params.docId),
    });

    const targetDir = await db.query.docs.findFirst({
      where: eq(docs.name, params.target),
    });

    if (!targetDir) {
      return { result: "Couldn't find target directory" };
    }

    const path = `${targetDir?.filePath}/${doc?.name}`;

    try {
      const id = nanoid(7);

      await db.insert(docs).values({
        id,
        name: doc?.name,
        kind: doc?.kind,
        etag: doc?.etag,
        versionId: doc?.versionId,
        runId: doc?.runId,
        summary: doc?.summary,
        rawData: doc?.rawData,
        filePath: path,
        embedding: doc?.embedding,
        userId: doc?.userId,
        parentDocId: doc?.parentDocId,
      });

      await copyObjectByName("docs", doc?.filePath, doc?.name, userId);

      await sendEvent(
        {
          event: "file_copied",
          payload: { chatId },
          chatId,
        },
        "chat",
      );

      return {
        result: "Success",
      };
    } catch (err) {
      logger.debug("error copying file: ", { err });
      return { error: "Error copying file" };
    }
  },
});
