import { action, chartFewshot } from "@/src/actions/chart/prompts";
import { actionsLogger } from "@/src/logger";
import { Message } from "@aleria/db";
import { generateCompletion } from "@aleria/web/lib/generate-completion";

type Payload = {
  userId: string;
  params: {
    data: string;
    request: string;
  };
};

export async function generateChart(payload: Payload) {
  const { userId, params } = payload;
  const logger = actionsLogger({ id: userId });

  logger.debug("payload", payload);

  const history = [
    ...chartFewshot,
    {
      role: "user",
      content: `generate a chart based on these instructions: ${params.request} for data: ${params.data}`,
    },
    {
      role: "system",
      content: action,
    },
  ];
  try {
    const chart =
      (await generateCompletion(history as Message[], 0.1, 1000)) || "";

    const json = await JSON.parse(chart);
    const { data, series } = json;

    logger.debug(`generated chart: ${chart}`);

    return {
      data,
      series,
    };
  } catch (err) {
    logger.error("error generating chart: ", { err });

    return { error: "Error generating chart" };
  }
}
