import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, deleteDoc, docs } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { deleteObjectByName } from "@aleria/jobs/src/minio";
import { inArray } from "drizzle-orm";

export const delete_file = createAction({
  name: "delete_file",
  prompt: `Use this function to delete file from dataroom`,

  schema: {
    docIds: ["document ids"],
  },

  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const docIds = await db.query.docs.findMany({
        where: inArray(docs.id, params.docIds),
      });

      if (docIds.length === 0) {
        return { result: "Couldn't find such file" };
      }

      logger.debug("docs: ", docIds);

      await Promise.all(
        docIds.map(async ({ id, filePath, kind }) => {
          await deleteDoc(id);
          if (filePath && kind === "file") {
            await deleteObjectByName("docs", filePath);
          }
        }),
      );

      await sendEvent(
        {
          event: "file_deleted",
          payload: {},
          chatId,
        },
        "chat",
      );

      return {
        result: "Success",
      };
    } catch (err) {
      logger.debug("error deleting file: ", { err });
      return { error: "Error deleting file" };
    }
  },
});
