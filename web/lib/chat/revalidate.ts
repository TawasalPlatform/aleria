"use server";

import { revalidatePath } from "next/cache";

export async function revalidateAgent(agentId: string) {
  revalidatePath(`/agents/${agentId}`);
}

export async function revalidateDataroom(agentId: string) {
  revalidatePath(`/agents/${agentId}/dataroom`);
}

export async function revalidateWorkspace(workspaceId: string) {
  revalidatePath(`/workspaces/${workspaceId}`);
}

export async function revalidateFeed() {
  revalidatePath("/feed");
}

export async function revalidateStream(agentId: string) {
  revalidatePath(`/agents/${agentId}/stream`);
}
