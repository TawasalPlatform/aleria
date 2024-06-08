import { generateEmbedding } from "@/lib/embedding";
import logger from "@/lib/logger";
import { db, docs, docsToAgents, getDocsByVector } from "@aleria/db";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");
  const agentId = searchParams.get("agentId") as string;

  logger.info("/api/retrieve → request", { query, agentId, url: req.url });

  try {
    const agentDocsIds = await db.transaction(async (tx) => {
      const result: string[] = [];

      const parents = await tx.query.docsToAgents.findMany({
        where: eq(docsToAgents.agentId, agentId),
        columns: { docId: true },
      });

      for (const parent of parents) {
        result.push(
          ...(
            await tx.query.docs.findMany({
              where: eq(docs.parentDocId, parent.docId),
              columns: { id: true },
            })
          ).map(({ id }) => id),
        );
      }

      return [...parents.map(({ docId }) => docId), ...result];
    });

    logger.info("/api/retrieve → info", {
      query,
      agentDocs: agentDocsIds,
      url: req.url,
    });

    const embedding = query ? await generateEmbedding(query!) : undefined;

    const result = await getDocsByVector(embedding, agentDocsIds);

    logger.info("/api/retrieve → result", { result });

    return Response.json({ data: result });
  } catch (error) {
    logger.error("/api/retrieve → error", { error });

    return Response.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
