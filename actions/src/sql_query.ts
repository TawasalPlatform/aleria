import { client as clickhouse } from "@aleria/actions/src/utils/clickhouse";
import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { format } from "date-fns";

const currentDate = format(new Date(), "MMMM yyyy");

export const sql_query = createAction({
  name: "sql_query",
  prompt: `Use this action when you have sql table. If user asks something relative dates, you must reason based on current date: ${currentDate}. If not asked about dates – don't use it.`,

  schema: {
    query: "your sql query",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const result = await clickhouse.query({
        query: decodeURIComponent(params.query as string),
      });

      const json = await result.json();

      logger.debug("sql-query → json", { json });

      return { data: json.data };
    } catch (err) {
      logger.error("Error performing sql query: ", { err });

      return { error: "Error performing sql query" };
    }
  },
});
