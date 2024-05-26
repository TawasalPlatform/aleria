import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { cosineDistance } from "pgvector/drizzle-orm";
import {
  agents,
  agentsSettings,
  agentsWidgets,
  db,
  docs,
  docsToAgents,
  logs,
  messages,
  users,
} from ".";

export const findAgents = (userID: any) =>
  db.query.agents.findMany({
    where: eq(agents.user, userID),
    orderBy: [desc(agents.createdAt)],
  });

export const findAgent = (id: any) =>
  db.query.agents.findFirst({
    where: eq(agents.id, id),
    with: {
      settings: true,
    },
  });

export const deleteAgent = async (id: any) => {
  await db.delete(docsToAgents).where(eq(docsToAgents.agentId, id));
  await db.delete(agents).where(eq(agents.id, id));
};

export const getMessages = async (agentId: any) => {
  return await db.query.messages.findMany({
    where: eq(messages.agentId, agentId),
    orderBy: [asc(messages.timestamp)],
  });
};

export const replaceHistory = async (agentId: any, history: any) => {
  await db.delete(messages).where(eq(messages.agentId, agentId));
  for (const message of history) {
    const { role, content } = message;
    await db.insert(messages).values({
      id: nanoid(),
      agentId,
      role: role,
      content,
    });
  }
};

export async function getAgentDocs(agentId: string) {
  return (
    await db
      .select({
        docs,
        docsToAgents,
      })
      .from(docsToAgents)
      .innerJoin(docs, eq(docsToAgents.docId, docs.id))
      .where(eq(docsToAgents.agentId, agentId))
      .orderBy(docs.description)
  ).map(({ docs, docsToAgents: { isActive } }) => ({
    ...docs,
    isActive,
  }));
}

export async function getActiveAgentDocs(agentId: string) {
  return (
    await db
      .select({
        docs,
      })
      .from(docsToAgents)
      .innerJoin(docs, eq(docsToAgents.docId, docs.id))
      .where(
        and(eq(docsToAgents.agentId, agentId), eq(docsToAgents.isActive, true)),
      )
  ).map(({ docs }) => ({
    ...docs,
  }));
}

export async function getActiveAgentDocsCount(agentId: string) {
  return await db
    .select({
      count: count(),
    })
    .from(docsToAgents)
    .innerJoin(docs, eq(docsToAgents.docId, docs.id))
    .where(
      and(eq(docsToAgents.agentId, agentId), eq(docsToAgents.isActive, true)),
    );
}

export async function setDocActive(
  { agentId, docId }: { agentId: string; docId: string },
  flag: boolean,
) {
  await db
    .update(docsToAgents)
    .set({ isActive: flag })
    .where(
      and(eq(docsToAgents.docId, docId), eq(docsToAgents.agentId, agentId)),
    );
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
  await db
    .update(docsToAgents)
    .set({ isActive: false })
    .where(eq(docsToAgents.agentId, agentId));
}

export function findDoc(nodeId: string) {
  return db.query.docs.findFirst({
    where: eq(docs.id, nodeId),
  });
}

export function getDocs(agentId: string) {
  return db
    .select({
      docs,
    })
    .from(docsToAgents)
    .innerJoin(docs, eq(docsToAgents.docId, docs.id))
    .where(eq(docsToAgents.agentId, agentId));
}

export function getNestedDocs(docIDs: string[]) {
  return docIDs.map(async (docId) => {
    const nested = await db.query.docs.findMany({
      where: eq(docs.parentDocId, docId),
    });
    return nested.map(({ id }) => id);
  });
}

export function getDocsByVector(
  embedding: any,
  allDocIDs: string[] | undefined,
) {
  return db
    .select({
      description: docs.description,
      rawData: docs.rawData,
    })
    .from(docs)
    .orderBy(
      embedding ? cosineDistance(docs.embedding, embedding.data) : docs.id,
    )
    .where(inArray(docs.id, allDocIDs!))
    .limit(5);
}

export function findUser(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
  });
}

export function getLogs() {
  return db.select().from(logs).orderBy(desc(logs.timestamp));
}

export function addLogsFilter(query: any, filters: any) {
  return query.where(and(...filters));
}

// fix any please, it is in web/agents/actions as type = Settings
export function updateAgentSettings(id: string, settings: any) {
  return db
    .update(agentsSettings)
    .set(settings)
    .where(eq(agentsSettings.agentId, id));
}

export async function removeWidgets(id: string) {
  return await db
    .delete(agentsWidgets)
    .where(eq(agentsWidgets.id, id))
    .returning({ id: agentsWidgets.id });
}

export async function getWidgets(id: string) {
  return await db.query.agentsWidgets.findMany({
    where: eq(agentsWidgets.agentId, id),
  });
}
