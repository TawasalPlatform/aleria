import { Chat, ChatKind, chats, db, nanoid, usersToChats } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { and, desc, eq } from "drizzle-orm";
import { sortBy } from "lodash";
import { apiLogger } from "../logger";

const logger = apiLogger();

export async function getChatsList(userId: string, limit?: number) {
  try {
    const chatList = await db.query.chats.findMany({
      // fix: should be generic for all kinds lol
      where: and(eq(chats.userId, userId), eq(chats.kind, "notes")),
      orderBy: [desc(chats.createdAt)],
      limit,
      with: {
        usersToChats: {
          orderBy: desc(usersToChats.userId),
          with: { user: { columns: { email: true } } },
        },
      },
    });
    logger.debug("debug", { chatList, userId });

    const joinedChatsList = (
      await db
        .select({ chats })
        .from(usersToChats)
        .where(and(eq(usersToChats.userId, userId), eq(chats.kind, "notes")))
        .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    ).map(({ chats }) => chats);

    return sortBy([...chatList, ...joinedChatsList], "created_at");
  } catch (error) {
    logger.log("cannot get chats list", { error });
    throw error;
  }
}

// export async function remove(chatId: string) {
//   if (chatId) {
//     try {
//       await db.transaction(async (tx) => {
//         await tx.delete(usersToChats).where(eq(usersToChats.chatId, chatId));
//         await tx.delete(docsToChats).where(eq(docsToChats.chatId, chatId));
//         await tx.delete(chats).where(eq(chats.id, chatId));
//       });

//     } catch (err) {
//       logger.error("error deleting chat: ", { chatId, err });
//       throw err;
//     }
//   }
// }

export async function deleteChat(chatId: string, userId: string) {
  if (chatId) {
    try {
      await sendEvent(
        {
          event: "delete_chat",
          chatId,
          payload: {
            chatId,
            userId,
          },
        },
        "chat",
      );
    } catch (err) {
      logger.error("error deleting chat", { chatId, err });
    }
  }
}

export async function repinChat(chatId: string, userId: string) {
  if (chatId) {
    try {
      await sendEvent(
        {
          event: "chat_repinned",
          chatId,
          payload: {
            chatId,
            userId,
          },
        },
        "chat",
      );
    } catch (err) {
      logger.error("error deleting chat", { chatId, err });
    }
  }
}

export async function changeName(chatName: string, chat: Chat) {
  const { id, name } = chat || {};

  if (name === chatName || !id || !chat) {
    return chat;
  }

  if (name !== chatName && id && chat) {
    try {
      const updatedChat = await updateChat(id, {
        ...chat,
        name: chatName,
      });

      return updatedChat;
    } catch (err) {
      logger.error("error renaming chat: ", { id, err });
      throw err;
    }
  }
}

export async function updateChat(id: string, chat: typeof chats.$inferInsert) {
  const { name, kind } = chat;

  try {
    const [updatedChat] = await db
      .insert(chats)
      .values({
        id,
        name,
        kind,
      })
      .onConflictDoUpdate({
        target: chats.id,
        set: {
          name,
          kind,
        },
      })
      .returning();

    return updatedChat;
  } catch (error) {
    logger.log("cannot update chat", { error });
    throw error;
  }
}

export async function createNewChat(name: string, userId: string) {
  const id = nanoid(7);
  return await createChat(id, name, userId, "notes");
}

export async function createChat(
  id: string,
  name: string,
  userId: string,
  kind?: ChatKind,
) {
  try {
    const [newChat] = await db
      .insert(chats)
      .values({
        id,
        kind,
        name,
        userId,
      })
      .returning();

    return newChat;
  } catch (error) {
    logger.error("error while creating chat: ", { error });
    throw error;
  }
}

export async function getChat(id: string, userId: string) {
  try {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, id),
      with: {
        usersToChats: {
          orderBy: desc(usersToChats.userId),
          with: { user: { columns: { email: true } } },
        },
      },
    });

    if (chat) {
      const [access] = await db
        .select()
        .from(usersToChats)
        .where(
          and(eq(usersToChats.userId, userId), eq(usersToChats.chatId, id)),
        );

      // if (chat.userId === user.id || whitelist.includes(user.email)) {
      //   return { ...chat, rights: "chat" };
      // }

      if (access) {
        return { ...chat, rights: access.role };
      }
    }
  } catch (error) {
    logger.error("cannot get chat", { error });
    throw error;
  }
}

// export async function setChatUserRole({
//   userId,
//   chatId,
//   role,
// }: {
//   userId: string;
//   chatId: string;
//   role: ChatRoles;
// }) {
//   const chat = await getChat(chatId, userId);

//   await db
//     .update(usersToChats)
//     .set({ role })
//     .where(
//       and(eq(usersToChats.chatId, chatId), eq(usersToChats.userId, userId)),
//     );

// }
