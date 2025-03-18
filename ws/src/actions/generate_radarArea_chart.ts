import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  series: {
    angleKey: string;
    radiusKey: string;
    radiusName: string;
  }[];
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

export type Result = any[];

const prompt = `Generate radar area chart function for radar area type of charts.
 To retrieve data pass a query to "sqlQuery" param and connectionId of database as "connectionId" params
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_radarArea_chart = createAction<Params, Result>({
  name: "generate_radarArea_chart",
  prompt,

  schema: {
    title: "short title of the chart",
    series: [
      {
        angleKey:
          "The key to use to retrieve angle values from the data. Pass description key (such as category) (required)",
        radiusKey:
          "The key to use to retrieve radius values from the data. Pass numeric value (such as values) (required)",
        radiusName:
          "A human-readable description of the radius values. If supplied, this will be passed to the tooltip renderer as one of the parameters. (optional)",
      },
    ],
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },
  plans: ["pro", "enterprise", "ultimate"],

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    logger.debug("payload", payload);

    if (!params.series || Object.keys(params.series[0]).length < 3) {
      return {
        error: "series field is missing or incomplete for chart",
        instructions:
          "series field, including angleKey, radiusKey, radiusName fields is required for radar area chart",
      };
    }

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
