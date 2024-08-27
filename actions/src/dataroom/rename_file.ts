import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, renameDoc } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";
import path from "path";

export const rename_file = createAction({
  name: "rename_file",
  prompt: `Use this function to rename file or folder in dataroom, Important: Do not change file extension`,

  schema: {
    docId: "file or folder id",
    newFileName: "new file name without extension",
  },

  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const docIds = await db.query.docs.findMany({
        where: eq(docs.id, params.docId),
      });

      if (docIds.length === 0) {
        return { result: "Couldn't find such file" };
      }

      logger.debug("docIds: ", docIds);

      await Promise.all(
        docIds.map(async ({ id, filePath, name }) => {
          if (name) {
            const ext = path.parse(filePath).ext.toLowerCase();
            const newPath = filePath.replace(name, params.newFileName) + ext;

            await renameDoc(id, params.newFileName, newPath);
          }
        }),
      );

      await sendEvent(
        {
          event: "file_renamed",
          payload: { chatId },
          chatId,
        },
        "chat",
      );

      return {
        result: "Success",
      };
    } catch (err) {
      logger.debug("error renaming file: ", { err });
      return { error: "Error renaming file" };
    }
  },
});
