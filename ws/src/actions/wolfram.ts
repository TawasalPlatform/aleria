import { createAction } from "@aleria/ws/src/actions/utils/create";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  query: string;
};

type Result = string;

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
      } catch (error: any) {
        logger.error("Error performing wolfram alpha request: ", { error });

        return {
          error: error?.message,
          instructions:
            "write a brief error message for the user when wolfram alpha request fails, DO NOT EXPOSE technical details",
        };
      }
    };

    return await wolfram();
  },
});
