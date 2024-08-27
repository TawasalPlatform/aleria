import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, moveDoc } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";

export const move_file = createAction({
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
        return { result: "Couldn't find such file" };
      }

      const targetDir = await db.query.docs.findFirst({
        where: eq(docs.name, params.target),
      });

      if (!targetDir) {
        return { result: "Couldn't find target directory" };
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
        result: "Success",
      };
    } catch (err) {
      logger.debug("error moving file: ", { err });
      return { error: "Error moving file" };
    }
  },
});
