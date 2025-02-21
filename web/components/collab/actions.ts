"use server";

import { api } from "@/api-client";
import { kindToRoute } from "@/app/(main)/chats/[id]/kindToRoute";
import { getChat, getMe } from "@/app/actions";
import { ChatKind, ChatRoles, chats, db, usersToChats } from "@aleria/db";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addUserToChat({
  userId,
  chatId,
}: {
  userId: string;
  chatId: string;
}) {
  try {
    const res = await api().chats[":chatId"].collab.$post({
      param: { chatId },
      json: { userId },
    });

    if (res.ok) {
      const { chat, user } = await res.json();
      revalidatePath(`/${kindToRoute[chat.kind as ChatKind]}/${chat.id}`);
      return { chat, user };
    }
  } catch (error) {
    console.error("Failed to fetch team:", error);
    return null;
  }
}

export async function removeChatUser({
  userId,
  chatId,
}: {
  userId: string;
  chatId: string;
}) {
  const res = await api().chats[":chatId"].collab.$delete({
    param: { chatId },
    json: { userId },
  });

  if (res.ok) {
    const chat = await res.json();
    revalidatePath(`/${kindToRoute[chat.kind as ChatKind]}/${chatId}`);
  }
}

export async function changeTokenRole({
  chatId,
  role,
}: {
  chatId: string;
  role: ChatRoles;
}) {
  const user = await getMe();

  const [chat] = await db
    .update(chats)
    .set({ inviteRole: role })
    .where(and(eq(chats.id, chatId), eq(chats.userId, user.id)))
    .returning();

  revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
}

export async function setChatUserRole({
  userId,
  chatId,
  role,
}: {
  userId: string;
  chatId: string;
  role: ChatRoles;
}) {
  const chat = await getChat(chatId);

  await db
    .update(usersToChats)
    .set({ role })
    .where(
      and(eq(usersToChats.chatId, chatId), eq(usersToChats.userId, userId)),
    );

  revalidatePath(`/${chat.kind}/${chatId}`);
}

export async function generateInviteToken(formData: FormData) {
  const chatId = formData.get("chatId") as string;
  const role = formData.get("inviteRole") as ChatRoles;

  const res = await api().chats["invite-token"].$get({
    query: { role, chatId },
  });
  if (res.ok) {
    const { chat } = await res.json();

    revalidatePath(`/${kindToRoute[chat?.kind as ChatKind]}/${chatId}`);
  }
}
