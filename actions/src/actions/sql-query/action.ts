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

  try {
    const query = decodeURIComponent(params.query as string);

    const result = await clickhouse.query({
      query,
    });

    const json = await result.json();

    logger.debug("sql-query → json", { json });

    return { data: json.data };
  } catch (err) {
    logger.error("Error performing sql query: ", { err });

    return { error: "Error performing sql query" };
  }
}
