import { chats, db, docsToChats, usersToChats } from "@aleria/db";
import { eq } from "drizzle-orm";
import { io } from "..";
import { wsLogger } from "../logger";

type Payload = {
  chatId: string;
  userId: string;
};

export const onChatDeleted = async (payload: Payload) => {
  const logger = wsLogger({ id: payload.userId });

  try {
    await db.transaction(async (tx) => {
      await tx
        .delete(usersToChats)
        .where(eq(usersToChats.chatId, payload.chatId));
      await tx
        .delete(docsToChats)
        .where(eq(docsToChats.chatId, payload.chatId));
      await tx.delete(chats).where(eq(chats.id, payload.chatId));
    });

    logger.debug("chat deleted", payload);

    io.in(`user-${payload.userId}`).socketsJoin(`chat-${payload.chatId}`);
    io.to(`chat-${payload.chatId}`).emit("chat_deleted", payload);
  } catch (e) {
    logger.error("on chat delete error", { e });
  }
};
