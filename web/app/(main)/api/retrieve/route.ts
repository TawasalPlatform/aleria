import { generateEmbedding } from "@/lib/embedding";
import logger from "@/lib/logger";
import { db, docsToAgents, getDocsByVector } from "@aleria/db";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");
  const agentId = searchParams.get("agentId") as string;

  logger.info("/api/retrieve → request", { query, agentId, url: req.url });

  try {
    const agentDocs = await db.query.docsToAgents.findMany({
      where: eq(docsToAgents.agentId, agentId),
    });

    logger.info("/api/retrieve → info", { query, agentDocs, url: req.url });

    const embedding = query ? await generateEmbedding(query!) : undefined;

    const result = await getDocsByVector(
      embedding,
      agentDocs.map(({ docId }) => docId),
    );

    logger.info("/api/retrieve → result", { result });

    return Response.json({ data: result });
  } catch (error) {
    logger.error("/api/retrieve → error", { error });

    return Response.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
