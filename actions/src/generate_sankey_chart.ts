import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { parse } from "partial-json";

type Params = {
  data: string;
  fromKey: string;
  toKey: string;
  sizeKey: string;
  title: string;
};

type Result = {
  data?: any[];
};

const prompt = `Generate sankey chart function for sankey type of charts. Provide JSON as { data: [{ key: value, key2: value2, key3: value3 }, { key: value, key2: value2, key3: value3 }] }`;

export const generate_sankey_chart = createAction<Params, Result>({
  name: "generate_sankey_chart",
  prompt,

  schema: {
    data: "JSON with the exact data from the context. No sql queries, no action requests, correct clear data. ",
    fromKey: "defines the start node of each link.",
    toKey: "defines the end node of each link",
    sizeKey: "defines the size of each link.",
    title: "short title of the chart",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    if (!params.fromKey || !params.toKey || !params.sizeKey) {
      return {
        error: "some required fields are missing for chart",
        instructions:
          "fromKey, toKey, sizeKey fields are required for sankey chart",
      };
    }

    logger.debug("payload", payload);

    if (typeof params.data === "string") {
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

    if (Object.keys(params.data[0]).length > 3) {
      return {
        error: "cannot be more than 3 values in data",
        instructions:
          "sankey chart using x, y and z values, so reformat data to be just 3 parameters – for example, you can merge some of keys",
      };
    }

    return { result: { data: params.data } };
  },
});
