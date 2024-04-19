"use server";

import { queries } from "@aleria/drizzle";

import { revalidatePath } from "next/cache";

export async function getAgentDocs(agentId: string) {
  return queries.getAgentDocs(agentId);
}

export async function getActiveAgentDocs(agentId: string) {
  return queries.getActiveAgentDocs(agentId);
}

export async function getActiveAgentDocsCount(agentId: string) {
  return queries.getActiveAgentDocsCount(agentId);
}

export async function setDocActive(
  { agentId, docId }: { agentId: string; docId: string },
  flag: boolean,
) {
  queries.setDocActive({ agentId, docId }, flag);
  revalidatePath(`/agents/${agentId}/dataroom`);
}

export async function deleteDoc(docId: string, agentId: string) {
  queries.deleteDoc(docId, agentId);
  revalidatePath(`/agents/${agentId}/dataroom`);
}

export async function clearActiveDocs(agentId: string) {
  queries.clearActiveDocs(agentId);
  revalidatePath(`/agents/${agentId}/dataroom`);
}
