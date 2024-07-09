"use server";

import { getMe } from "@/app/actions";
import * as queries from "@aleria/db";
import { db, docs } from "@aleria/db";
import { revalidatePath } from "next/cache";

export async function ingestUrls(formData: FormData) {
  const urls = formData.getAll("urls") as string[];
  const workspaceId = formData.get("workspaceId") as string;
  const agentId = formData.get("agentId") as string;
  const user = await getMe();

  console.log({ agentId, workspaceId });

  for (const url of urls) {
    const { hostname, pathname } = new URL(url);

    await db
      .insert(docs)
      .values({
        filePath: url,
        kind: "url",
        name: `${hostname}${pathname}`,
        userId: user.id,
      })
      .returning({ id: docs.id, name: docs.name, userId: docs.userId });
  }

  formData.set("url", "");

  revalidatePath(`/workspaces/sources/${workspaceId}`);
  revalidatePath(`/agentId/sources/${agentId}`);
}

// todo: move everything to ws

export async function setDocActive(
  { agentId, docId }: { agentId: string; docId: string },
  flag: boolean,
) {
  queries.setDocActive({ agentId, docId }, flag);

  revalidatePath(`/agents/${agentId}/dataroom`);
}

export async function setWsDocActive(
  { workspaceId, docId }: { workspaceId: string; docId: string },
  flag: boolean,
) {
  queries.setWsDocActive({ workspaceId, docId }, flag);

  revalidatePath(`/workspaces/${workspaceId}`);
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
