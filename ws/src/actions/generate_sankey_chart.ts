import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  fromKey: string;
  toKey: string;
  sizeKey: string;
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

export type Result = any[];

const prompt = `Generate sankey chart function for sankey type of charts.
 To retrieve data pass a query to "sqlQuery" param and connectionId of database as "connectionId" params
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_sankey_chart = createAction<Params, Result>({
  name: "generate_sankey_chart",
  prompt,

  schema: {
    fromKey: "defines the start node of each link.",
    toKey: "defines the end node of each link",
    sizeKey: "defines the size of each link.",
    title: "short title of the chart",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },
  plans: ["pro", "enterprise", "ultimate"],

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.fromKey || !params.toKey || !params.sizeKey) {
      return {
        error: "some required fields are missing for chart",
        instructions:
          "fromKey, toKey, sizeKey fields are required for sankey chart",
      };
    }

    logger.debug("payload", payload);

    if (params.sqlQuery) {
      const res = await sqlQueryAction({
        ...payload,
        params: {
          ...payload.params,
          connectionId: params.connectionId,
          query: params.sqlQuery,
        },
      });

      if (res.result && Object.keys(res.result[0]).length !== 3) {
        return {
          error: "cannot be more than or less than 3 values in data",
          instructions:
            "sankey chart using x, y and z values, so reformat data to be just 3 parameters – for example, you can merge some of keys",
        };
      }

      return res;
    }

    return {
      error: "no sql query and connectionId presented",
      instructions:
        "pass sql query and connectionId to retrive data for chart. if you don't have it – say user that you can create charts only when working with tables as sources",
    };
  },
});
