import { and, desc, eq, notInArray } from "drizzle-orm";
import _ from "lodash";
import { chats, db, usersToChats } from "..";

export const findChats = async (userId: string, limit?: number) => {
  const chatList = await db
    .select()
    .from(chats)
    .where(
      and(
        eq(chats.userId, userId),
        notInArray(chats.kind, ["dataroom", "meeting", "workspace"]),
      ),
    )
    .orderBy(desc(chats.createdAt));

  const joinedChatsList = (
    await db
      .select({ chats })
      .from(usersToChats)
      .innerJoin(chats, eq(chats.id, usersToChats.chatId))
      .where(
        and(
          eq(chats.userId, userId),
          notInArray(chats.kind, ["dataroom", "meeting", "workspace"]),
          eq(usersToChats.userId, userId),
        ),
      )
  ).map(({ chats }) => chats);

  return [...chatList, ...joinedChatsList];
};

export const getChats = async (userId: string) => {
  const chatList = await db
    .selectDistinct()
    .from(chats)
    .where(eq(chats.userId, userId))
    .orderBy(desc(chats.createdAt));

  const joinedChatsList = (
    await db
      .select({ chats })
      .from(usersToChats)
      .where(eq(usersToChats.userId, userId))
      .innerJoin(chats, eq(chats.id, usersToChats.chatId))
  ).map(({ chats }) => chats);

  return _.uniqBy([...chatList, ...joinedChatsList], "id");
};

export const getChatUsers = async (chatId: string) => {
  return await db.query.usersToChats.findMany({
    where: eq(usersToChats.chatId, chatId),
    with: { user: { columns: { email: true } } },
  });
};

export function updateName(chatId: string, name: string) {
  return db.update(chats).set({ name }).where(eq(chats.id, chatId)).returning({
    id: chats.id,
    name: chats.name,
  });
}

export const getChat = async (chatId: string) => {
  return await db.query.chats.findFirst({
    where: eq(chats.id, chatId),
  });
};
