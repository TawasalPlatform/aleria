import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { and, eq } from "drizzle-orm";
import path from "path";

export const open_file = createAction({
  name: "open_file",
  prompt: `Use this function to open file inside user interface (Only PDF)`,

  schema: {
    fileName: "file name",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const ext = path.parse(params.fileName).ext.toLowerCase();
      const file = await db.query.docs.findFirst({
        where: and(eq(docs.userId, userId), eq(docs.name, params.fileName)),
      });

      if (ext === ".pdf" && file) {
        await sendEvent(
          {
            event: "open_file",
            payload: {
              fileName: params.fileName,
              userId,
            },
          },
          "user",
        );

        return {
          result: "Success",
        };
      } else {
        return {
          result: "Error",
          message: "File not found",
        };
      }
    } catch (err) {
      logger.debug("error opening file: ", { err });
      return { error: "Error opening file" };
    }
  },
});
