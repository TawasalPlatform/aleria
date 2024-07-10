import { actionsLogger } from "@/src/logger";

type Payload = {
  userId: string;
  params: {
    query: string;
  };
};

export async function wolframAlpha(payload: Payload) {
  const { userId, params } = payload;
  const logger = actionsLogger({ id: userId });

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
}
