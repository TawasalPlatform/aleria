"use server";

import { revalidatePath } from "next/cache";

export async function revalidateChat(chatId?: string | null) {
  console.log("revalidating chat id: ", chatId);
  if (chatId) revalidatePath(`/chats/${chatId}`);
}

export async function revalidateChats() {
  revalidatePath(`/chats`);
}

export async function revalidateDataroom() {
  revalidatePath(`/dataroom`);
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
  revalidatePath(`/chats/${chatId}/stream`);
}

export async function revalidate(path: string, type?: "layout" | "page") {
  revalidatePath(path, type);
}
