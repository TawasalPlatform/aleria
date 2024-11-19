import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  data: string;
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
    angleKey: "The key to use to retrieve angle values from the data, always must be numeric values, select the right column from the retrieved data for this parameter",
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

    if (params.sqlQuery && params.connectionId) {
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
