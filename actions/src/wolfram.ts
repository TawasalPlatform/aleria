import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";

type Params = {
  query: string;
};

type Result = {
  result?: string;
  error?: string;
};

export const wolfram = createAction<Params, Result>({
  name: "wolfram",
  prompt:
    "For any and every math, science or chemistry questions. Use when you encounter any numbers or equations",

  schema: {
    query: "query",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    const wolfram = async () => {
      try {
        const url = `https://www.wolframalpha.com/api/v1/llm-api?input=${params.query}&appid=22R4K9-5GEWPAY7AL`;

        logger.debug(`wolfram url: ${url}`);

        const result = await fetch(url);
        const text = await result.text();

        logger.debug(`wolfram result: `, { text });

        return { result: text };
      } catch (err) {
        logger.error("Error performing wolfram alpha request: ", { err });

        return { error: "Error performing wolfram alpha request" };
      }
    };

    return await wolfram();
  },
});
