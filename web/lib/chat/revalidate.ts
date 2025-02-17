"use server";

import { revalidatePath } from "next/cache";

export async function revalidateChat(chatId?: string | null) {
  if (chatId) revalidatePath(`/chats/${chatId}`);
}

export async function revalidateNotes() {
  revalidatePath(`/notes`);
}

export async function revalidateDataroom(id?: string) {
  const path = id ? `/dataroom/${id}` : `/dataroom`;

  revalidatePath(path);
}

export async function revalidateWorkspace(workspaceId: string) {
  revalidatePath(`/workspaces/${workspaceId}`);
}

export async function revalidateFeed() {
  revalidatePath("/feed");
}

export async function revalidateTeamFeed(teamId: string) {
  revalidatePath(`/feed/${teamId}`);
}

export async function revalidateStream(chatId: string) {
  revalidatePath(`/notes/${chatId}/stream`);
}

export async function revalidate(path: string, type?: "layout" | "page") {
  revalidatePath(path, type);
}
