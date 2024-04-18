import { check } from "k6";
import http from "k6/http";

const rps = 300;

export const options = {
  scenarios: {
    constant_request_rate: {
      executor: "constant-arrival-rate",
      rate: rps,
      timeUnit: "1s", //
      duration: "5s",
      preAllocatedVUs: 100, // how large the initial pool of VUs would be
      maxVUs: 1000, // if the preAllocatedVUs are not enough, we can initialize more
    },
  },
};

export default function () {
  const chatBody = {
    stream: false,
    model: "aleria",
    max_tokens: 2048,
    messages: [
      {
        role: "system",
        content: "",
      },
      {
        role: "user",
        content: "OH HI MARK",
      },
    ],
    actions: {
      enabled: true,
      messages: [
        {
          role: "system",
          content: `Example of dialogue with using actions below:\n${JSON.stringify(
            [
              {
                role: "user",
                content: "search online about latest LLM updates",
              },
              {
                role: "assistant",
                content:
                  '<multiplefunctions>\n<functioncall>{"name": "get_with_params", "params": {"url": "https://api.aleria.cloud/search", "query": "latest LLM updates"}}</functioncall>\n</multiplefunctions>',
              },
              {
                role: "user",
                content: "generate image of it",
              },
              {
                role: "assistant",
                content:
                  '<multiplefunctions>\n<functioncall>{"name": "get_with_params", "params": {"url": "https://api.aleria.cloud/generate_image", "prompt": "Large Language Model"}}</functioncall>\n</multiplefunctions>',
              },
              {
                role: "user",
                content: "do we have anything related in db?",
              },
              {
                role: "assistant",
                content: `<multiplefunctions><functioncall>{"name": "get_with_params", "params": {"url": "https://aleria.cloud/api/retrieve", "query": "Large Language Model", "doc_ids":"[\"/afj3919378/\",\"/kawfoafwoafj/\"]"}}</functioncall></multiplefunctions>`,
              },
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
                content:
                  "<multiplefunctions>\n<functioncall>" +
                  '{"name": "generate_chart", "params": {"data": [{"year": 2001, "revenue": 5.363, "net_profit": -0.025, "assets": 6.021, "equity": 3.92}, {"year": 2006, "revenue": 19.32, "net_profit": 1.989, "assets": 17.21, "equity": 9.984}, {"year": 2011, "revenue": 108.3, "net_profit": 25.92, "assets": 116.4, "equity": 76.62}, {"year": 2012, "revenue": 156.5, "net_profit": 41.73, "assets": 176.1, "equity": 118.2}, {"year": 2013, "revenue": 170.9, "net_profit": 37.04, "assets": 207, "equity": 123.5}, {"year": 2014, "revenue": 182.8, "net_profit": 39.51, "assets": 231.8, "equity": 111.5}, {"year": 2015, "revenue": 233.7, "net_profit": 53.39, "assets": 290.5, "equity": 119.4}, {"year": 2016, "revenue": 215.6, "net_profit": 45.69, "assets": 321.7, "equity": 128.2}, {"year": 2017, "revenue": 229.2, "net_profit": 48.35, "assets": 375.3, "equity": 134.0}, {"year": 2018, "revenue": 265.6, "net_profit": 59.53, "assets": 365.7, "equity": 107.1}, {"year": 2019, "revenue": 260.2, "net_profit": 55.25, "assets": 338.5, "equity": 90.48}, {"year": 2020, "revenue": 274.5, "net_profit": 57.41, "assets": 323.9, "equity": 65.33}, {"year": 2021, "revenue": 365.8, "net_profit": 94.68, "assets": 351.0, "equity": 63.09}, {"year": 2022, "revenue": 394.3, "net_profit": 99.8, "assets": 352.8, "equity": 50.67}, {"year": 2023, "revenue": 383.3, "net_profit": 97.0, "assets": 352.6, "equity": 62.15}], "series": [{"type": "area", "xKey": "year", "yKey": "revenue", "direction": "vertical", "stacked": false}, {"type": "area", "xKey": "year", "yKey": "net_profit", "direction": "vertical", "stacked": false}, {"type": "area", "xKey": "year", "yKey": "assets", "direction": "vertical", "stacked": false}, {"type": "area", "xKey": "year", "yKey": "equity", "direction": "vertical", "stacked": false}]},' +
                  "<multiplefunctions>\n<functioncall>",
              },
            ],
            null,
            2,
          )}`,
        },
        {
          role: "user",
          content: "OH HI MARK",
        },
        {
          role: "system",
          content: `Access API tools at https://api.aleria.cloud. Use get_with_params() or post_with_params() as needed.

          - Science, math, or chemistry queries:
            \`{function_name:"get_with_params",params:{url:'https://www.wolframalpha.com/api/v1/llm-api',input:"query",appid:'22R4K9-5GEWPAY7AL'}}\`
          
          - Email requests in markdown:
            \`{function_name:"post_with_params",params:{url:'https://api.aleria.cloud/send_email',to_email:"recipient",subject:"subject",body_markdown:"content"}}\`
          
          - Image generation (instant/high-quality):
            Instant: \`{function_name:"get_with_params",params:{url:'https://api.aleria.cloud/generate_image',prompt:"prompt"}}\`
            High-Quality: \`{function_name:"get_with_params",params:{url:'https://api.aleria.cloud/generate_image_long',prompt:"prompt"}}\`
          
          - Online search:
            \`{function_name:"get_with_params",params:{url:'https://api.aleria.cloud/search',query:"search_query"}}\`
          
          - Video generation:
            \`{function_name:"get_with_params",params:{url:'https://api.aleria.cloud/generate_video',prompt:"prompt"}}\`
          
          - Chart generation:
          Return info in the following format: {
            "data": [
              { "key": "Jan", "key": 2.3, "key": "162000" },
              { "key": "Mar", "key": "6.3", "key": "302000" },
            ],
            "series": [
              { "type": "bar", "xKey": "month", "yKey": "iceCreamSales", "direction":"direction", "stacked": false by default | true, "normalizedTo": value to normalize , if type = 'pie': "angleKey": "key", "legendItemKey: "key" },
              { "type": "line", "xKey": "month", "yKey": "avgTemp", "direction":"direction", "stacked": false by default | true, "normalizedTo": value to normalize,  if type = 'pie': "angleKey": "key", "legendItemKey: "key"  },
              ]
          }
          
          Current date is April 2024.`,
        },
      ],
    },
    temperature: 0.1,
  };

  const host = "api.aleria.cloud";
  const path = "/v1/chat/completions";
  const url = `https://${host}${path}`;
  const res = http.post(url, JSON.stringify(chatBody), {
    headers: {
      "Content-Type": "application/json",
      "X-USER-ID": "PWND",
      "X-REQUEST-ID": "PWND",
      "X-AGENT-ID": "PWND",
    },
  });

  console.log(JSON.stringify(res.body()));

  check(res, {
    "has status 200": (r) => r.status === 200,
    url: (r) => r.url === "https://api.aleria.cloud/v1/chat/completions",
  });
}
