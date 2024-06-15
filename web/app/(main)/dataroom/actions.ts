"use server";

import * as queries from "@aleria/db";
import { revalidatePath } from "next/cache";

// todo: move everything to ws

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

export async function updateAgentDocs(agentId: string, docId: string) {
  await queries.addAgentDocs(agentId, docId);

  revalidatePath(`/agents/${agentId}/dataroom`);
}
