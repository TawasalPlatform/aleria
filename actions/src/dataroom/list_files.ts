import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { getAppDocs, getUserDocList } from "@aleria/db";

export const list_files = createAction({
  name: "list_files",
  prompt: `Use this function to list all files of user`,

  schema: {},

  action: async function (payload) {
    const { userId, chatId } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`list files payload:`, { payload });

    try {
      const data = chatId
        ? await getAppDocs(chatId)
        : await getUserDocList(userId);

      return { data };
    } catch (err) {
      logger.debug("list files error: ", { err });
      return { error: "List files errored" };
    }
  },
});
