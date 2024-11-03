import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { copyObjectByName } from "@aleria/upload/src/minio";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

type Params = {
  docId: string;
  target: string;
};

type Result = {
  message: string;
  id?: string;
};

export const copy_file = createAction<Params, Result>({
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

    if (!doc) {
      return {
        error: "source file not found",
        instructions: "verify the file ID and try again",
      };
    }

    const targetDir = await db.query.docs.findFirst({
      where: eq(docs.name, params.target),
    });

    if (!targetDir) {
      return {
        error: "couldn't find target directory",
        instructions: "verify the target directory name and try again",
      };
    }

    const path = `${targetDir.filePath}/${doc.name}`;

    try {
      const id = nanoid(7);

      await db.insert(docs).values({
        id,
        name: doc.name,
        kind: doc.kind,
        etag: doc.etag,
        versionId: doc.versionId,
        runId: doc.runId,
        summary: doc.summary,
        rawData: doc.rawData,
        filePath: path,
        embedding: doc.embedding,
        userId: doc.userId,
        parentDocId: doc.parentDocId,
      });

      await copyObjectByName("docs", doc.filePath, doc.name, userId);

      await sendEvent(
        {
          event: "file_copied",
          payload: { chatId },
          chatId,
        },
        "chat",
      );

      return {
        result: {
          message: "Success",
          id,
        },
      };
    } catch (error: any) {
      logger.debug("error copying file: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and run copy action again`,
      };
    }
  },
});
