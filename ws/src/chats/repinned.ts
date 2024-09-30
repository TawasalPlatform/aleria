import { chats, db } from "@aleria/db";
import { eq, not } from "drizzle-orm";
import { io } from "..";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  chatId: string;
};

export const onChatRepinned = async (payload: Payload) => {
  const logger = wsLogger({ id: payload.userId });

  logger.log("on chat repinned", payload);

  try {
    await db
      .update(chats)
      .set({
        isPinned: not(chats.isPinned),
      })
      .where(eq(chats.id, payload.chatId));

    logger.debug("chat repinned", payload);

    io.in(`user-${payload.userId}`).socketsJoin(`chat-${payload.chatId}`);
    io.to(`chat-${payload.chatId}`).emit("chat_repinned", payload);
  } catch (e) {
    logger.error("on chat repinned error", { e });
  }
};
