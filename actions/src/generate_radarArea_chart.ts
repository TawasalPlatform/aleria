import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";

type Params = {
  data: string | any[];
  series: {
    angleKey: string;
    radiusKey: string;
    radiusName: string;
  }[];
  title: string;
};

type Result = {
  data?: any[];
};

const prompt = `Generate radar area chart function for radar area type of charts. Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_radarArea_chart = createAction<Params, Result>({
  name: "generate_radarArea_chart",
  prompt,

  schema: {
    data: "JSON with the exact data from the context. No sql queries, no action requests, correct clear data. ",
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
  },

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
            "radar area chart using x, y and z values, so reformat data to be just 3 parameters – for example, you can merge some of keys",
        };
      }

      return { result: { data: json } };
    }

    if (Object.keys(params.data[0]).length > 3) {
      return {
        error: "cannot be more than 3 values in data",
        instructions:
          "radar area chart using x, y and z values, so reformat data to be just 3 parameters – for example, you can merge some of keys",
      };
    }

    return { result: { data: params.data } };
  },
});
