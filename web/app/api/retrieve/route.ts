import { generateEmbedding } from "@/lib/embedding";
import logger from "@/lib/logger";

import { queries } from "@aleria/drizzle";
import { uniq } from "lodash";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");
  const docIDs = searchParams.getAll("doc_ids");

  logger.info("/api/retrieve → request", { query, docIDs, url: req.url });

  try {
    const allDocIDsPromises = queries.getNestedDocs(docIDs);
    const allNestedIDs = await Promise.all(allDocIDsPromises);

    logger.info("/api/retrieve → allNestedIDs", { allNestedIDs });

    const allDocIDs = uniq([...docIDs, ...allNestedIDs.flat()]);

    logger.info("/api/retrieve → info", { query, allDocIDs, url: req.url });

    const embedding = query ? await generateEmbedding(query!) : undefined;
    const result = await queries.getDocsByVector(embedding, allDocIDs);

    logger.info("/api/retrieve → result", { result });

    return Response.json({ data: result });
  } catch (error) {
    logger.error("/api/retrieve → error", { error });

    return Response.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
