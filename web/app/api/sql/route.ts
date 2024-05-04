import { client } from "@/app/api/sql/clickhouse";
import logger from "@/lib/logger";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  logger.info("/api/sql → request", { query, url: req.url });

  try {
    const result = await client.query({
      query: decodeURIComponent(query as string),
      clickhouse_settings: { limit: "50" },
    });

    logger.info("/api/sql → result", { result });

    const json = await result.json();

    logger.info("/api/sql → json", { json });

    return Response.json({ data: json.data });
  } catch (error) {
    logger.error("/api/sql → error", { error });

    return Response.json(
      { message: "Internal Server Error", error: error },
      { status: 500 },
    );
  }
}
