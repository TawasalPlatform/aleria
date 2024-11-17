import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  data: string | any[];
  xKey: string;
  yKey: string;
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

export type Result = any[];

const prompt = `Generate waterfall chart function for waterfall type of charts.
 Always prefer "sqlQuery" param over "data", but if you don't have databases – pass as data.
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_waterfall_chart = createAction<Params, Result>({
  name: "generate_waterfall_chart",
  prompt,

  schema: {
    data: "JSON with the exact data from the context. No sql queries, no action requests, correct clear data. ",
    xKey: "string of x axis primary key (required)",
    yKey: "yKey supplies numerical values for the Number Axis.",
    title: "short title of the chart",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.xKey || !params.yKey) {
      return {
        error: "some required fields are missing for chart",
        instructions: "yKey and xKey fields are required for waterfall chart",
      };
    }

    logger.debug("payload", payload);

    if (params.sqlQuery) {
      if (params.connectionId) {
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
        error: "connectionId field is required",
        instructions:
          "if you have connectionId for this database – provide. if not – provide data for generating chart.",
      };
    }

    if (typeof params.data === "string") {
      if (!params.data.includes('"')) {
        return {
          error: "malformed json",
          instructions:
            'it seems like you passed json as string and with single quote, not double. either pass correct array or string with double quotes. for example, `data: [{ "key": value }]` or `data: "[{ "key": value }]"`',
        };
      }

      const json = parse(params.data);

      if (Object.keys(json[0]).length > 3) {
        return {
          error: "cannot be more than 3 values in data",
          instructions:
            "sankey chart using x, y and z values, so reformat data to be just 3 parameters – for example, you can merge some of keys",
        };
      }

      return { result: json };
    }

    if (Object.keys(params.data[0]).length > 2) {
      return {
        error: "cannot be more than 2 values in data",
        instructions:
          "waterfall chart using x and y values, so reformat data to be just 2 parameters – for example, you can merge some of keys",
      };
    }

    return { result: params.data };
  },
});
