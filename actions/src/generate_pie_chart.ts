import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  data: string | any[];
  angleKey: string;
  calloutLabelKey: string;
  sectorLabelKey: string;
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

export type Result = any[];

const prompt = `Generate pie chart function for pie type of charts.
 Always prefer "sqlQuery" param over "data", but if you don't have databases – pass as data.
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_pie_chart = createAction<Params, Result>({
  name: "generate_pie_chart",
  prompt,

  schema: {
    data: "JSON of type: {asset: 'asset', amount: 'amount'}",
    title: "short title of the chart",
    angleKey: "The key to use to retrieve angle values from the data",
    calloutLabelKey: "The key to use to retrieve label values from the data",
    sectorLabelKey:
      "The key to use to retrieve sector label values from the data.",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.angleKey || !params.calloutLabelKey || !params.sectorLabelKey) {
      return {
        error: "some required fields are missing for chart",
        instructions:
          "angleKey, calloutLabelKey, sectorLabelKey fields are required for bubble chart",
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
      if (Object.keys(json[0]).length > 2) {
        return {
          error: "cannot be more than 2 values in data",
          instructions:
            "pie chart using x and y values, so reformat data to be just 2 parameters – for example, you can merge some of keys",
        };
      }

      return { result: json };
    }

    if (Object.keys(params.data[0]).length > 2) {
      return {
        error: "cannot be more than 2 values in data",
        instructions:
          "pie chart using x and y values, so reformat data to be just 2 parameters – for example, you can merge some of keys",
      };
    }

    return { result: params.data };
  },
});
