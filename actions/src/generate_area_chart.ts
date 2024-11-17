import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";

type Params = {
  data: string | any[];
  xKey: string;
  title: string;
};

type Result = {
  data?: any[];
};

const prompt = `Generate area chart function for area type of charts. Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_area_chart = createAction<Params, Result>({
  name: "generate_area_chart",
  prompt,

  schema: {
    data: "JSON with the exact data from the context. No sql queries, no action requests, correct clear data. ",
    xKey: "string of x axis primary key (required)",
    title: "short title of the chart",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.data) {
      return {
        error: "missing required field for chart: xKey",
        instructions: "xKey field is required for area chart",
      };
    }

    logger.debug("payload", payload);

    if (typeof params.data === "string") {
      if (!params.data.includes('"')) {
        return {
          error: "malformed json",
          instructions:
            'it seems like you passed json as string and with single quote, not double. either pass correct array or string with double quotes. for example, `data: [{ "key": value }]` or `data: "[{ "key": value }]"`',
        };
      }

      const json = parse(params.data);
      return { result: { data: json } };
    }

    return { result: { data: params.data } };
  },
});
