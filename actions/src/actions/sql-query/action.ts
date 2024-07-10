import { client as clickhouse } from "@/src/clickhouse";
import { actionsLogger } from "@/src/logger";

type Payload = {
  userId: string;
  params: {
    query: string;
  };
};

export async function sqlQuery(payload: Payload) {
  const { userId, params } = payload;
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

  return await query();
}
