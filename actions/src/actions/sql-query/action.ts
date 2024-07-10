import { client as clickhouse } from "@/src/clickhouse";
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

export async function sqlQuery(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
  const logger = actionsLogger({ id: userId });

  const query = async () => {
    try {
      const result = await clickhouse.query({
        query: decodeURIComponent(params.query as string),
      });

      logger.debug("sql-query → result", { result });

      const json = await result.json();

      logger.debug("sql-query → json", { json });

      return { result: json.data };
    } catch (err) {
      logger.error("Error performing sql query: ", { err });

      return { error: "Error performing sql query" };
    }
  };

  const { result, error } = await query();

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
}
