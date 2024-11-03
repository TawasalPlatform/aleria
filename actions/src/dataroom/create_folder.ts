import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

type Params = {
  folderName: string;
  target: string;
};

type Result = {
  message: string;
  id?: string;
};

export const create_folder = createAction<Params, Result>({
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
        return {
          error: "target directory not found",
          instructions: "verify the target directory name and try again",
        };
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
        result: {
          message: "Success",
          id,
        },
      };
    } catch (error: any) {
      logger.debug("error creating folder: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and create folder again`,
      };
    }
  },
});
