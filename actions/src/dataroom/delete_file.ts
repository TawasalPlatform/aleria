import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, deleteDoc, docs } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { inArray } from "drizzle-orm";

type Params = {
  docIds: string[];
};

type Result = {
  message: string;
  deletedIds?: string[];
};

export const delete_file = createAction<Params, Result>({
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
        return {
          error: "Couldn't find such file",
          instructions: "verify the document IDs and try again",
        };
      }

      logger.debug("docs: ", docIds);

      await Promise.all(
        docIds.map(async ({ id }) => {
          await deleteDoc(id);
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
        result: {
          message: "Success",
          deletedIds: docIds.map((doc) => doc.id),
        },
      };
    } catch (error: any) {
      logger.debug("error deleting file: ", { error });
      return {
        error,
        instructions: `try to fix this error ${error?.message} and delete file again`,
      };
    }
  },
});
