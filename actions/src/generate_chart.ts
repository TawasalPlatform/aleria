import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { Message } from "@aleria/db";
import { generateCompletion } from "@aleria/web/lib/generate-completion";

type Params = {
  data: string;
  request: string;
};

type Result = {
  data?: any;
  series?: any[];
};

const chartTypes = ["bar", "pie", "line", "area", "scatter"];

export const example = {
  name: "chart",
  params: {
    data: [
      {
        year: 2001,
        revenue: 5.363,
        net_profit: -0.025,
        assets: 6.021,
        equity: 3.92,
      },
      {
        year: 2006,
        revenue: 19.32,
        net_profit: 1.989,
        assets: 17.21,
        equity: 9.984,
      },
      {
        year: 2011,
        revenue: 108.3,
        net_profit: 25.92,
        assets: 116.4,
        equity: 76.62,
      },
      {
        year: 2012,
        revenue: 156.5,
        net_profit: 41.73,
        assets: 176.1,
        equity: 118.2,
      },
      {
        year: 2013,
        revenue: 170.9,
        net_profit: 37.04,
        assets: 207,
        equity: 123.5,
      },
      {
        year: 2014,
        revenue: 182.8,
        net_profit: 39.51,
        assets: 231.8,
        equity: 111.5,
      },
      {
        year: 2015,
        revenue: 233.7,
        net_profit: 53.39,
        assets: 290.5,
        equity: 119.4,
      },
      {
        year: 2016,
        revenue: 215.6,
        net_profit: 45.69,
        assets: 321.7,
        equity: 128.2,
      },
      {
        year: 2017,
        revenue: 229.2,
        net_profit: 48.35,
        assets: 375.3,
        equity: 134.0,
      },
      {
        year: 2018,
        revenue: 265.6,
        net_profit: 59.53,
        assets: 365.7,
        equity: 107.1,
      },
      {
        year: 2019,
        revenue: 260.2,
        net_profit: 55.25,
        assets: 338.5,
        equity: 90.48,
      },
      {
        year: 2020,
        revenue: 274.5,
        net_profit: 57.41,
        assets: 323.9,
        equity: 65.33,
      },
      {
        year: 2021,
        revenue: 365.8,
        net_profit: 94.68,
        assets: 351.0,
        equity: 63.09,
      },
      {
        year: 2022,
        revenue: 394.3,
        net_profit: 99.8,
        assets: 352.8,
        equity: 50.67,
      },
      {
        year: 2023,
        revenue: 383.3,
        net_profit: 97.0,
        assets: 352.6,
        equity: 62.15,
      },
    ],
    series: [
      {
        type: "area",
        xKey: "year",
        yKey: "revenue",
        direction: "vertical",
        stacked: false,
      },
      {
        type: "area",
        xKey: "year",
        yKey: "net_profit",
        direction: "vertical",
        stacked: false,
      },
      {
        type: "area",
        xKey: "year",
        yKey: "assets",
        direction: "vertical",
        stacked: false,
      },
      {
        type: "area",
        xKey: "year",
        yKey: "equity",
        direction: "vertical",
        stacked: false,
      },
    ],
  },
};

const shots = [
  {
    role: "user",
    content:
      "please generate area type chart for this info: Financial performance in billions of US dollars\n" +
      "2001... 2006... 2011 2012 2013 2014 2015 2016 2017 2018 2019 2020 2021 2022 2023\n" +
      "Turnover 5.363... 19.32... 108.3 156.5 170.9 182.8 233.7 215.6 229.2 265.6 260.2 274.5 365.8 394.3 383.3\n" +
      "Net income -0.025... 1.989... 25.92 41.73 37.04 39.51 53.39 45.69 48.35 59.53 55.25 57.41 94.68 99.80 97.00\n" +
      "Assets 6.021... 17.21... 116.4 176.1 207 231.8 290.5 321.7 375.3 365.7 338.5 323.9 351.0 352.8 352.6\n" +
      "Equity 3.92... 9.984... 76.62 118.2 123.5 111.5 119.4 128.2 134.0 107.1 90.48 65.33 63.09 50.67 62.15",
  },
  {
    role: "assistant",
    content: getExample(example),
  },
] as Shot[];

const system = `Instructions:
- Chart can be of the following types: "bar", "pie", "line", "area", "scatter",
– Chart generation; DO NOT PROVIDE ANY INFO EXCEPT RAW JSON. Return info in the following format:
  {
    "data": [
      { "key": "Jan", "key": 2.3, "key": "162000" },
      { "key": "Mar", "key": "6.3", "key": "302000" },
    ],
    "series": [
      {
        "type": "bar", "xKey": "month", "yKey": "iceCreamSales", "direction": "direction", "stacked": false by default | true, "normalizedTo": value to normalize, if type = 'pie': "angleKey": "key", "legendItemKey: "key" },
      { "type": "line", "xKey": "month", "yKey": "avgTemp", "direction": "direction", "stacked": false by default | true, "normalizedTo": value to normalize, if type = 'pie': "angleKey": "key", "legendItemKey: "key"  },
    ]
  }
`;

export const generate_chart = createAction<Params, Result>({
  name: "generate_chart",
  prompt: `Generate chart`,

  schema: {
    data: "String with the exact data from the context. No sql queries, no action requests, correct clear data",
    request: "user's request",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });
    const maxRetries = 5;

    logger.debug("payload", payload);

    async function generateChart(retryCount = 0, err?: string) {
      if (retryCount >= maxRetries) {
        logger.error("Maximum number of retries reached");

        return {
          error: "Failed to generate chart after multiple attempts",
          instructions: "say to user to try later or with different data",
        };
      }

      const history = [
        ...shots,
        {
          role: "user",
          content: `generate a chart based on these instructions: ${params.request} for data: ${params.data}`,
        },
        {
          role: "system",
          content: system,
        },
        err && {
          role: "system",
          content: `Previously generated chart raised an error: ${err}`,
        },
      ];

      try {
        const chart =
          (await generateCompletion(history as Message[], 0.1, 1000)) || "";

        const json = await JSON.parse(chart);
        const { data, series } = json;

        const validatedSeries = series?.map((series: any) => {
          if (series?.type && chartTypes.includes(series.type)) {
            return series;
          }
          throw new Error(
            `${chart} Invalid chart series type, series type must be one of these: bar, pie, line, area, scatter`,
          );
        });

        logger.debug(`generated chart: ${chart}`);

        return {
          result: {
            data,
            series: validatedSeries,
          },
          instructions:
            "dont present chart as image, it is already rendered in interface. also don't repeat yourself in presenting data if it is already in history",
        };
      } catch (error) {
        logger.log("error generating chart, regenerating...: ", { error });

        return await generateChart(retryCount + 1, error as string);
      }
    }

    return await generateChart();
  },
});
