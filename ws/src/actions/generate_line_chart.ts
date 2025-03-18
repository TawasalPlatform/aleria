import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  title: string;
  xKey: string;
  connectionId?: string;
  sqlQuery?: string;
};

type Result = any[];

const prompt = `Generate line chart function for line type of charts.
 To retrieve data pass a query to "sqlQuery" param and connectionId of database as "connectionId" params
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }
 Important note! Values on the y axis must be in numeric format, not strings
 `;

export const generate_line_chart = createAction<Params, Result>({
  name: "generate_line_chart",
  prompt,

  schema: {
    xKey: "string of x axis primary key (required)",
    title: "short title of the chart",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },
  plans: ["pro", "enterprise", "ultimate"],

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.xKey) {
      return {
        error: "missing required field for chart: xKey",
        instructions: "xKey field is required for line chart",
      };
    }

    logger.debug("payload", payload);

    if (params.sqlQuery) {
      return await sqlQueryAction({
        ...payload,
        params: {
          ...payload.params,
          connectionId: params.connectionId,
          query: params.sqlQuery,
        },
      });
    }

    return {
      error: "no sql query and connectionId presented",
      instructions:
        "pass sql query and connectionId to retrive data for chart. if you don't have it – say user that you can create charts only when working with tables as sources",
    };
  },
});
