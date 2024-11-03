import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import {
  getAppDocs,
  getUserDocList,
  StrippedDoc,
  StrippedDocWithoutPath,
} from "@aleria/db";

type Params = {};

type Result = StrippedDoc[] | StrippedDocWithoutPath[];

export const list_files = createAction<Params, Result>({
  name: "list_files",
  prompt: `Use this function to list all files of user`,

  schema: {},

  action: async function (payload) {
    const { userId, chatId } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`list files payload:`, { payload });

    try {
      const result = chatId
        ? await getAppDocs(chatId)
        : await getUserDocList(userId);

      return { result };
    } catch (error: any) {
      logger.debug("list files error: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and retrieve file list again`,
      };
    }
  },
});
