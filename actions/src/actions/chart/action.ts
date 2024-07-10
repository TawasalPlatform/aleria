import { action, chartFewshot } from "@/src/actions/chart/prompts";
import { actionsLogger } from "@/src/logger";
import { ChatMessage } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { generateCompletion } from "@aleria/web/lib/generate-completion";

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: {
    data: string;
    request: string;
  };
  requestId: string;
  agentId?: string | null;
};

export async function generateChart(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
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
      (await generateCompletion(history as ChatMessage[], 0.1, 1000)) || "";

    const json = await JSON.parse(chart);
    const { data, series } = json;

    logger.debug(`generated chart: ${chart}`);

    //FIXME just respond with action result in route and consume it in ws/src/socket/messages/send.ts:178
    await sendEvent(
      {
        event: "action_fulfilled",
        user_id: userId,
        payload: {
          agentId,
          result: {
            data,
            series,
          },
          model,
          name,
          actionMessageId,
          params,
          requestId,
          user_id: userId,
        },
      },
      "user",
    );

    return chart;
  } catch (err) {
    logger.error("error generating chart: ", { err });
    //FIXME just respond with action result in route and consume it in ws/src/socket/messages/send.ts:178

    await sendEvent(
      {
        event: "action_fulfilled",
        user_id: userId,
        payload: {
          agentId,
          result: {
            data: [],
            series: [],
            error: "Error generating chart",
          },
          model,
          name,
          actionMessageId,
          params,
          requestId,
          user_id: userId,
        },
      },
      "user",
    );
  }
}
