import { api } from "@/lib/hono-client";
import { Chat, ChatRoles, ChatUser, Message, StrippedDoc } from "@aleria/db";

export async function getChat(chatId: string): Promise<Chat | undefined> {
  const res = await api().chats[":chatId"].$get({ param: { chatId } });

  return (await res.json()).chat;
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
  return await api().chats["user-role"].$put({
    query: { chatId, userId, role },
  });
}

export async function getChatWithRights(
  chatId: string,
): Promise<Chat & { rights: ChatRoles; usersToChats: ChatUser[] }> {
  const res = await api().chats["rights"][":chatId"].$get({
    param: { chatId },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch chat rights: ${res.status}`);
  }

  return await res.json();
}

export async function generateChatInviteToken({
  chatId,
  role,
}: {
  chatId: string;
  role: ChatRoles;
}) {
  const res = await api().chats["invite-token"].$get({
    query: { chatId, role },
  });

  return (await res.json()).chat;
}

export async function getChats(): Promise<Chat[]> {
  const res = await api().chats.$get();

  return (await res.json()).chats;
}

export async function deleteChat(chatId: string) {
  return await api().chats.$delete({ query: { chatId } });
}

export async function createChat(name: string): Promise<Chat> {
  const res = await api().chats.$post({ query: { name } });

  return (await res.json()).chat;
}

export async function updateChatName(
  name: string,
  chat: Chat,
): Promise<Chat | undefined> {
  const res = await api().chats.$put({
    json: { name, chat },
  });

  return (await res.json()).chat;
}

export async function pinChat(chatId: string) {
  return await api().chats.pin.$put({ query: { chatId } });
}

export async function getChatDocs(
  chatId: string,
): Promise<StrippedDoc[] | undefined> {
  try {
    const res = await api().chats[":chatId"]["active"].$get({
      param: { chatId },
    });
    const data = await res.json();
    return data.docs;
  } catch (error) {
    console.log("failed to fetch active docs: ", error);
  }
}

export async function get({ chatId }: { chatId?: string }): Promise<Message[]> {
  const res = await api().messages[":chatId?"].$get({ param: { chatId } });

  return (await res.json()).messages as Message[];
}
