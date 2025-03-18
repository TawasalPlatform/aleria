import { Shot, createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";
import { action as sqlQueryAction } from "./sql_query";

type Params = {
  xKey: string;
  yKey: string;
  sizeKey: string;
  title: string;
  connectionId?: string;
  sqlQuery?: string;
};

type Result = any[];

const shots = [
  {
    role: "assistant",
    content: JSON.stringify([
      {
        height: 174,
        weight: 65.6,
        age: 21,
      },
      {
        height: 175.3,
        weight: 71.8,
        age: 23,
      },
    ]),
  },
] as Shot[];

const prompt = `Generate bubble chart function for bubble type of charts.
 To retrieve data pass a query to "sqlQuery" param and connectionId of database as "connectionId" params
 Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }.
 Remember: all values must be numbers, otherwise render will fail.`;

export const generate_bubble_chart = createAction<Params, Result>({
  name: "generate_bubble_chart",
  prompt,

  schema: {
    xKey: "string of x axis primary key (required)",
    yKey: "The key to use to retrieve y-values from the data. (required)",
    sizeKey:
      "The key to use to retrieve size values from the data, used to control the size of the markers",
    title: "short title of the chart",
    connectionId: "id of database connection",
    sqlQuery:
      "if you can retrieve data from database, pass sql query as param here",
  },

  shots,
  plans: ["pro", "enterprise", "ultimate"],

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.xKey || !params.yKey || !params.sizeKey) {
      return {
        error: "some required fields are missing for chart",
        instructions:
          "xKey, sizeKey, yKey fields are required for bubble chart",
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
