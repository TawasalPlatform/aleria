import { chats, db, upsertMessage } from "@aleria/db";
import { io } from "@aleria/ws/src/index";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  email: string;
  chatName?: string | null;
  chatId?: string;
};

export const onJoined = async ({ userId, ...payload }: Payload) => {
  const logger = wsLogger({ id: userId });

  try {
    if (payload.chatId) {
      const chat = await db.query.chats.findFirst({
        where: eq(chats.id, payload.chatId),
      });

      await upsertMessage({
        id: nanoid(),
        chatId: null,
        role: "user_joined",
        content: JSON.stringify(payload),
        userId: chat?.userId,
      });

      io.in(`user-${chat?.userId}`).socketsJoin(`chat-${payload.chatId}`);
      io.to(`chat-${chat?.id}`).emit("user_joined", { userId, ...payload });
    }
  } catch (e) {
    logger.error(`on joined error:`, { e });
  }
};
