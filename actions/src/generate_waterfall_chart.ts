import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";

type Params = {
  data: string | any[];
  xKey: string;
  yKey: string;
  title: string;
};

type Result = {
  data?: any[];
};

const prompt = `Generate waterfall chart function for waterfall type of charts. Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_waterfall_chart = createAction<Params, Result>({
  name: "generate_waterfall_chart",
  prompt,

  schema: {
    data: "JSON with the exact data from the context. No sql queries, no action requests, correct clear data. ",
    xKey: "string of x axis primary key (required)",
    yKey: "yKey supplies numerical values for the Number Axis.",
    title: "short title of the chart",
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

      return { result: { data: json } };
    }

    if (Object.keys(params.data[0]).length > 2) {
      return {
        error: "cannot be more than 2 values in data",
        instructions:
          "waterfall chart using x and y values, so reformat data to be just 2 parameters – for example, you can merge some of keys",
      };
    }

    return { result: { data: params.data } };
  },
});
