import "server-only";

import { listObjects } from "@/app/minio";
import { auth } from "@/auth";
import { generateEmbedding } from "@/lib/embedding";
import { db, docs } from "@aleria/db";
import { eq } from "drizzle-orm";
import { cosineDistance } from "pgvector/drizzle-orm";

export async function searchDocs(query: string) {
  const user = (await auth())?.user;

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

export async function getUserDocList() {
  const user = (await auth())?.user;

  return await listObjects({
    bucket: "docs",
    prefix: user.id,
    recursive: true,
  });
}
