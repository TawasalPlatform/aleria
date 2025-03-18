import {
  chats,
  db,
  getAppDocs,
  getChatDocs,
  getUserDocList,
  StrippedDoc,
  StrippedDocWithoutPath,
} from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { eq } from "drizzle-orm";

type Params = {};

type Result = StrippedDoc[] | StrippedDocWithoutPath[];

export async function getDocs(userId: string, chatId?: string | null) {
  if (chatId) {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    if (chat?.kind === "dataroom") {
      return await getAppDocs(chatId);
    }
    return await getChatDocs(chatId);
  } else {
    return getUserDocList(userId);
  }
}

export const list_files = createAction<Params, Result>({
  name: "list_files",
  prompt: `Use this function to list all files of user`,
  schema: {},

  action: async function (payload) {
    const { userId, chatId } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`list files payload:`, { payload });

    try {
      const result = await getDocs(userId, chatId);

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
