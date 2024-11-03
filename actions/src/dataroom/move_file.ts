import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, moveDoc } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";

type Params = {
  fileName: string;
  target: string;
};

type Result = {
  message: string;
  movedIds?: string[];
};

export const move_file = createAction<Params, Result>({
  name: "move_file",
  prompt: `Use this function to move file inside dataroom`,

  schema: {
    fileName: "file name",
    target: "target directory name",
  },

  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const docIds = await db.query.docs.findMany({
        where: eq(docs.name, params.fileName),
      });

      logger.debug("docs: ", docIds);

      if (docIds.length === 0) {
        return {
          error: "Couldn't find such file",
          instructions: "verify the file name and try again",
        };
      }

      const targetDir = await db.query.docs.findFirst({
        where: eq(docs.name, params.target),
      });

      if (!targetDir) {
        return {
          error: "Couldn't find target directory",
          instructions: "verify the target directory name and try again",
        };
      }

      logger.debug("target directory: ", { targetDir });

      await Promise.all(
        docIds.map(async ({ id }) => {
          await moveDoc(id, targetDir.filePath);
        }),
      );

      await sendEvent(
        {
          event: "file_moved",
          payload: { chatId },
          chatId,
        },
        "chat",
      );

      return {
        result: {
          message: "Success",
          movedIds: docIds.map((doc) => doc.id),
        },
      };
    } catch (error: any) {
      logger.debug("error moving file: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and move files again`,
      };
    }
  },
});
