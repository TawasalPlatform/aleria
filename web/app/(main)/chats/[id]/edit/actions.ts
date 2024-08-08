"use server";

import { updateChat } from "@/app/actions";
import logger from "@/lib/logger";
import { Chat } from "@/types/common";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { redirect } from "next/navigation";

export async function editChat(chat: Chat, formData: FormData) {
  const name = formData.get("name") as string;

  try {
    await updateChat(chat.id, {
      ...chat,
      name,
    });

    await sendEvent(
      {
        event: "chat_actions-edited",
        chatId: chat.id,
        payload: {
          chatId: chat.id,
        },
      },
      "chat",
    );
  } catch (error) {
    logger.error("error while editing chat", { error });
    throw error;
  }
  redirect(`/chats/${chat.id}`);
}
