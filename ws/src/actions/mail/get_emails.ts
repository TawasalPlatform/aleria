import { getEmailsByParams } from "@aleria/db";
import { createAction } from "../utils/create";
import { ulogger } from "../utils/logger";

export const get_emails = createAction({
  name: "get_emails",
  prompt: `retrieve relevant emails based on user input`,
  schema: {
    fromDate: "postgres timestamp (ISO string), optional",
    toDate: "postgres timestamp (ISO string), optional",
    from: "email (string), optional",
    to: "email (string), optional",
    query:
      "query (string, optional) (use this if you see any string that user ask to find in content of emails)",
  },
  action: async function (payload) {
    const { userId, chatId, params } = payload;
    const logger = ulogger({ id: userId });

    logger.debug(`get emails payload:`, { payload });

    try {
      const result = await getEmailsByParams({
        fromDate: params?.fromDate ? params?.fromDate : undefined,
        toDate: params?.toDate ? params?.toDate : undefined,
        from: params?.from,
        to: params?.to,
        query: params?.query,
      });

      logger.debug(`get /emails result: `, { result });

      return {
        result,
        instructions:
          "tldr of emails that you get in result, do not list, do not include any links in your answer, just highlight insights to user about his request, try to keep your answer at 3 sentences or less",
      };
    } catch (err) {
      logger.error("error getting emails: ", { err });

      return {
        error: JSON.stringify(err),
        instructions:
          "write a brief of error message that user can understand, without exposing any technical details",
      };
    }
  },
});
