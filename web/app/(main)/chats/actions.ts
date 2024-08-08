"use server";

import { updateChat } from "@/app/actions";
import { Chat, chats, db, docsToChats, usersToChats } from "@aleria/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import logger from "@/lib/logger";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";

export async function remove(chatId: string) {
  if (chatId) {
    try {
      await db.transaction(async (tx) => {
        await tx.delete(usersToChats).where(eq(usersToChats.chatId, chatId));
        await tx.delete(docsToChats).where(eq(docsToChats.chatId, chatId));
        await tx.delete(chats).where(eq(chats.id, chatId));
      });

      revalidatePath("/chats/" + chatId);
      revalidatePath("/");
    } catch (err) {
      logger.error("error deleting chat: ", { chatId, err });
      throw err;
    }
  }
}

export async function deleteChat(chatId: string) {
  if (chatId) {
    try {
      const params = {
        event: "chat_deleted",
        chatId,
        payload: {
          chatId,
        },
      };

      await sendEvent(params, "chat");
    } catch (err) {
      logger.error("error deleting chat", { chatId, err });
    }
  }

  redirect("/chats");
}

export async function repinChat(chatId: string, userId: string) {
  if (chatId) {
    try {
      const params = {
        event: "chat_repinned",
        chatId,
        payload: {
          chatId,
          userId,
        },
      };

      await sendEvent(params, "chat");
    } catch (err) {
      logger.error("error deleting chat", { chatId, err });
    }
  }
}

export async function changeName(chatName: string, chat: Chat) {
  const { id, name } = chat || {};

  if (name !== chatName && id && chat) {
    try {
      await updateChat(id, {
        ...chat,
        name: chatName,
      });

      revalidatePath(`/chats/${id}`);
    } catch (err) {
      logger.error("error renaming chat: ", { id, err });
      throw err;
    }
  }
}

export async function updateMemory(
  userId: string | null | undefined,
  messageIds: string[],
) {
  try {
    if (userId) {
      await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/summarize/${userId}`,
        {
          method: "POST",
          body: JSON.stringify({ messageIds }),
          headers: {
            Accept: "application/json",
          },
        },
      );
    }
  } catch (err) {
    logger.error("error updating memory: ", { err });
  }
}

export async function revalidateChatDataroom(id: string) {
  revalidatePath(`/chats/${id}/dataroom`);
}

export async function revalidateWsSources(id: string) {
  revalidatePath(`/workspaces/sources/${id}`);
}

export async function revalidateDataroomApp(appId: string) {
  revalidatePath(`/dataroom/${appId}`);
}
