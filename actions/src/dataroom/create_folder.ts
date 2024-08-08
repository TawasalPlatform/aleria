import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export const create_folder = createAction({
  name: "create_folder",
  prompt: `Use this function to create folder in dataroom`,

  schema: {
    folderName: "folder name",
    target: "target folder",
  },

  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    const id = nanoid(7);

    try {
      const targetDir = await db.query.docs.findFirst({
        where: eq(docs.name, params.target),
      });

      if (!targetDir) {
        return { result: "Couldn't find target directory" };
      }

      const path = `${targetDir.filePath}/${params.folderName}`;

      await db.insert(docs).values({
        id,
        name: params.folderName,
        kind: "folder",
        filePath: path,
        userId,
      });

      await sendEvent(
        {
          event: "folder_created",
          payload: {},
          chatId,
        },
        "chat",
      );

      return {
        result: "Success",
      };
    } catch (err) {
      logger.debug("error creating folder: ", { err });
      return { error: "Error creating folder" };
    }
  },
});
