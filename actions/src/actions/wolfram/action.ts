import { actionsLogger } from "@/src/logger";
import { sendEvent } from "@aleria/jobs/src/lib/event";

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: {
    query: string;
  };
  requestId: string;
  agentId?: string | null;
};

export async function wolframAlpha(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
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

  const { result, error } = await wolfram();

  await sendEvent(
    {
      event: "action_fulfilled",
      user_id: userId,
      payload: {
        agentId,
        result: { result, error },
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

  return { result, error };
}
