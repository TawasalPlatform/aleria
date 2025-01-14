import { and, count, desc, eq, inArray, notInArray } from "drizzle-orm";
import _ from "lodash";
import {
  ChatKind,
  chats,
  db,
  embeddings,
  messages,
  messagesToEmbeddings,
  usersToChats,
} from "..";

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

// export const getChats = async (userId: string, kind?: ChatKind) => {
//   const chatList = await db
//     .selectDistinct()
//     .from(chats)
//     .where(and(eq(chats.userId, userId), kind && eq(chats.kind, kind)))
//     .orderBy(desc(chats.updatedAt));

//   const joinedChatsList = (
//     await db
//       .select({ chats })
//       .from(usersToChats)
//       .where(and(eq(usersToChats.userId, userId), kind && eq(chats.kind, kind)))
//       .innerJoin(chats, eq(chats.id, usersToChats.chatId))
//   ).map(({ chats }) => chats);

//   return _.uniqBy([...chatList, ...joinedChatsList], "id");
// };

// remove embedding from here
export const getChats = async (
  userId: string,
  kind?: ChatKind,
  queryEmbedding?: any,
) => {
  if (!queryEmbedding) {
    const chatList = await db
      .selectDistinct()
      .from(chats)
      .where(and(eq(chats.userId, userId), kind && eq(chats.kind, kind)))
      .orderBy(desc(chats.updatedAt));

    const joinedChatsList = (
      await db
        .select({ chats })
        .from(usersToChats)
        .where(
          and(eq(usersToChats.userId, userId), kind && eq(chats.kind, kind)),
        )
        .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    ).map(({ chats }) => chats);

    return _.uniqBy([...chatList, ...joinedChatsList], "id");
  }

  const relevantMessages = await db
    .select({
      chatId: messages.chatId,
    })
    .from(messages)
    .innerJoin(
      messagesToEmbeddings,
      eq(messages.id, messagesToEmbeddings.messageId),
    )
    .innerJoin(embeddings, eq(messagesToEmbeddings.embeddingId, embeddings.id))
    .where(eq(messages.userId, userId))
    // .orderBy(cosineDistance(embeddings.embedding, queryEmbedding.data[0]))
    .limit(10);

  const chatIds = relevantMessages
    .map((m) => m.chatId)
    .filter((id): id is string => id !== null);

  const chatList = await db
    .selectDistinct()
    .from(chats)
    .where(
      and(
        eq(chats.userId, userId),
        kind && eq(chats.kind, kind),
        inArray(chats.id, chatIds),
      ),
    );

  return chatList;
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

export const getChat = async (chatId: string | null) => {
  if (chatId) {
    return await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });
  }
};

export async function updateChatToken(
  chatId: string,
  userId: string,
  token: string,
) {
  const [chat] = await db
    .update(chats)
    .set({ inviteToken: token })
    .where(and(eq(chats.id, chatId), eq(chats.userId, userId)))
    .returning();
  return chat;
}

export async function getChatsCount(
  userId: string,
  kind?: ChatKind,
): Promise<number> {
  const [result] = await db
    .select({ count: count().as("count") })
    .from(chats)
    .where(and(eq(chats.userId, userId), kind && eq(chats.kind, "mail")));

  return result?.count || 0;
}
