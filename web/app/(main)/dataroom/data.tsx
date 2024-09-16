import "server-only";

import { getMe } from "@/app/actions";
import { generateEmbedding } from "@/lib/embedding";
import { db, docs } from "@aleria/db";
import { eq } from "drizzle-orm";
import { cosineDistance } from "pgvector/drizzle-orm";

export async function searchDocs(query: string) {
  const user = await getMe();

  const embedding = await generateEmbedding(query);

  return await db
    .select()
    .from(docs)
    .orderBy(
      embedding ? cosineDistance(docs.embedding, embedding.data) : docs.id,
    )
    .where(eq(docs.userId, user.id))
    .limit(5);
}
