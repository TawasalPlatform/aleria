import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, renameDoc } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";
import path from "path";

type Params = {
  docId: string;
  newFileName: string;
};

type Result = {
  message: string;
  id?: string;
  newName?: string;
};

export const rename_file = createAction<Params, Result[]>({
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
        return {
          error: "Couldn't find such file",
          instructions: "verify the file ID and try again",
        };
      }

      logger.debug("docIds: ", docIds);

      const result = await Promise.all(
        docIds.map(async ({ id, filePath, name }) => {
          if (name) {
            const ext = path.parse(filePath).ext.toLowerCase();
            const newPath = filePath.replace(name, params.newFileName) + ext;

            await renameDoc(id, params.newFileName, newPath);
            return { message: "Success", id, newName: params.newFileName };
          }
          return { message: "Skipped - no name", id };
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

      return { result };
    } catch (error: any) {
      logger.debug("error renaming file: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and rename file again`,
      };
    }
  },
});
