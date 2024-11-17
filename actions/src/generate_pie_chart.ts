import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";

type Params = {
  data: string | any[];
  angleKey: string;
  calloutLabelKey: string;
  sectorLabelKey: string;
  title: "short title of the chart";
};

type Result = {
  data?: any[];
};

const prompt = `Generate pie chart function for pie type of charts. Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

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

      return { result: { data: json } };
    }

    if (Object.keys(params.data[0]).length > 2) {
      return {
        error: "cannot be more than 2 values in data",
        instructions:
          "pie chart using x and y values, so reformat data to be just 2 parameters – for example, you can merge some of keys",
      };
    }

    return { result: { data: params.data } };
  },
});
