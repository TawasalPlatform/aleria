import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  angleKey: string;
  calloutLabelKey: string;
  sectorLabelKey: string;
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

export type Result = any[];

const prompt = `Generate pie chart function for pie type of charts.
 To retrieve data pass a query to "sqlQuery" param and connectionId of database as "connectionId" params
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_pie_chart = createAction<Params, Result>({
  name: "generate_pie_chart",
  prompt,

  schema: {
    title: "short title of the chart",
    angleKey:
      "The key to use to retrieve angle values from the data, always must be numeric values, select the right column from the retrieved data for this parameter",
    calloutLabelKey: "The key to use to retrieve label values from the data",
    sectorLabelKey:
      "The key to use to retrieve sector label values from the data.",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },
  plans: ["pro", "enterprise", "ultimate"],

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
