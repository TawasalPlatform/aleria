import { generateEmbedding } from "@/lib/embedding";
import logger from "@/lib/logger";

import { queries } from "@aleria/drizzle";
import { uniq } from "lodash";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");
  const docIDs = searchParams.getAll("doc_ids");

  const allDocIDsPromises = queries.getNestedDocs(docIDs);

  const allNestedIDs = await Promise.all(allDocIDsPromises);

  const allDocIDs = uniq([...docIDs, ...allNestedIDs.flat()]);

  logger.info("retrieve request", { query, allDocIDs, url: req.url });

  const embedding = query ? await generateEmbedding(query!) : undefined;

  const result = await queries.getDocsByVector(embedding, allDocIDs);

  return Response.json({ data: result });
}
