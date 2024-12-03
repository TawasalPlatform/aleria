"use server";

import { updateChat } from "@/app/actions";
import { Chat, chats, db, docsToChats, usersToChats } from "@aleria/db";
import { revalidatePath } from "next/cache";

import logger from "@/lib/logger";
import { sendEvent } from "@aleria/db/send-ws-event";
import { eq } from "drizzle-orm";

export async function remove(chatId: string) {
  if (chatId) {
    try {
      await db.transaction(async (tx) => {
        await tx.delete(usersToChats).where(eq(usersToChats.chatId, chatId));
        await tx.delete(docsToChats).where(eq(docsToChats.chatId, chatId));
        await tx.delete(chats).where(eq(chats.id, chatId));
      });

      revalidatePath("/notes/" + chatId);
      revalidatePath("/");
    } catch (err) {
      logger.error("error deleting chat: ", { chatId, err });
      throw err;
    }
  }
}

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

  if (name !== chatName && id && chat) {
    try {
      await updateChat(id, {
        ...chat,
        name: chatName,
      });

      revalidatePath(`/notes/${id}`);
    } catch (err) {
      logger.error("error renaming chat: ", { id, err });
      throw err;
    }
  }
}

export async function summarizeHistoryManually(
  userId: string | null | undefined,
  messageIds: string[],
  chatId: string | null,
) {
  try {
    if (userId) {
      await fetch(`${process.env.JOBS_API_URL}/summarize/${userId}`, {
        method: "POST",
        body: JSON.stringify({ messageIds, chatId }),
        headers: {
          Accept: "application/json",
        },
      });
    }
  } catch (err) {
    logger.error("error updating memory: ", { err });
  }
}

export async function forwardMessages(
  messageIds: string[],
  userId: string,
  forwardTo: string,
  chatId?: string,
) {
  try {
    await sendEvent(
      {
        event: "forward_messages",
        payload: {
          messageIds,
          forwardTo,
          chatId,
        },
        chatId,
      },
      "chat",
    );
  } catch (err) {
    logger.error("error forwarding messages: ", { err });
  }
}

export async function revalidateChatDataroom(id: string) {
  revalidatePath(`/notes/${id}/dataroom`);
}

export async function revalidateWsSources(id: string) {
  revalidatePath(`/workspaces/sources/${id}`);
}

export async function revalidateDataroomApp(appId: string) {
  revalidatePath(`/dataroom/${appId}`);
}
