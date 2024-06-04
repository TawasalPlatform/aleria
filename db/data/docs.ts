import { and, count, desc, eq, inArray } from "drizzle-orm";
import { cosineDistance } from "pgvector/drizzle-orm";
import { db, docs, docsToAgents } from "..";

export async function getAgentDocs(agentId: string) {
  return await db
    .select({
      id: docs.id,
      name: docs.name,
      kind: docs.kind,
      etag: docs.etag,
      versionId: docs.versionId,
      runId: docs.runId,
      userId: docs.userId,
      parentDocId: docs.parentDocId,
      summary: docs.summary,
      rawData: docs.rawData,
      filePath: docs.filePath,
      createdAt: docs.createdAt,
    })
    .from(docsToAgents)
    .innerJoin(docs, eq(docsToAgents.docId, docs.id))
    .where(eq(docsToAgents.agentId, agentId))
    .orderBy(docs.name, desc(docs.createdAt));
}

export async function getUserDocs(userId: string) {
  return await db.query.docs.findMany({
    where: eq(docs.userId, userId),
    orderBy: desc(docs.createdAt),
    columns: {
      id: true,
      name: true,
      kind: true,
      etag: true,
      versionId: true,
      runId: true,
      userId: true,
      parentDocId: true,
      summary: true,
      rawData: true,
      filePath: true,
      createdAt: true,
    },
  });
}

export async function getActiveAgentDocsCount(agentId: string) {
  return await db
    .select({
      count: count(),
    })
    .from(docsToAgents)
    .innerJoin(docs, eq(docsToAgents.docId, docs.id))
    .where(and(eq(docsToAgents.agentId, agentId)));
}

export async function setDocActive(
  { agentId, docId }: { agentId: string; docId: string },
  flag: boolean,
) {
  if (flag) {
    await db.transaction(async (tx) => {
      await tx.insert(docsToAgents).values({ docId, agentId });
      const chunks = await tx.query.docs.findMany({
        where: eq(docs.parentDocId, docId),
      });

      await tx
        .insert(docsToAgents)
        .values(chunks.map(({ id }) => ({ agentId, docId: id })));
    });
  } else {
    await db
      .delete(docsToAgents)
      .where(
        and(eq(docsToAgents.docId, docId), eq(docsToAgents.agentId, agentId)),
      );
  }
}

export async function deleteDoc(docId: string, agentId: string) {
  const deleteNested = async (nestedIds: string[]) => {
    const nested = await db.query.docs.findMany({
      where: inArray(docs.parentDocId, nestedIds),
    });
    if (nested.length > 0) {
      const nestedIds = nested.map((child) => child.id);
      await deleteNested(nestedIds);
      await db
        .delete(docsToAgents)
        .where(inArray(docsToAgents.docId, nestedIds));
      await db.delete(docs).where(inArray(docs.id, nestedIds));
    }
  };

  const nested = await db.query.docs.findMany({
    where: eq(docs.parentDocId, docId),
  });
  if (nested.length > 0) {
    const nestedIds = nested.map((child) => child.id);
    await deleteNested(nestedIds);
    await db.delete(docsToAgents).where(inArray(docsToAgents.docId, nestedIds));
    await db.delete(docs).where(inArray(docs.id, nestedIds));
  }

  await db.delete(docsToAgents).where(eq(docsToAgents.docId, docId));
  await db.delete(docs).where(eq(docs.id, docId));
}

export async function clearActiveDocs(agentId: string) {
  await db.delete(docsToAgents).where(eq(docsToAgents.agentId, agentId));
}

export function findDoc(nodeId: string) {
  return db.query.docs.findFirst({
    where: eq(docs.id, nodeId),
  });
}

export function getDocsByVector(
  embedding: any,
  allDocIDs: string[] | undefined,
) {
  return db
    .select({
      name: docs.name,
      rawData: docs.rawData,
      path: docs.filePath,
    })
    .from(docs)
    .orderBy(
      embedding ? cosineDistance(docs.embedding, embedding.data) : docs.id,
    )
    .where(inArray(docs.id, allDocIDs!))
    .limit(5);
}

export async function addAgentDocs(agentId: string, docId: string) {
  try {
    await db.insert(docsToAgents).values({
      agentId,
      docId,
    });
  } catch (err) {
    console.log(err);
    throw err;
  }
}
