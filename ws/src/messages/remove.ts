import { db, messages } from "@aleria/db";
import { eq } from "drizzle-orm";
import { io } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  id: string;
};

export const onMessageRemoved =
  (user: User, ulogger: Logger) => async (payload: Payload) => {
    ulogger.log("on message remove", payload);

    try {
      const [message] = await db
        .update(messages)
        .set({ archived: true })
        .where(eq(messages.id, payload.id))
        .returning();

      io.to(`chat-${message.chatId}`).emit("message_removed", {
        id: message.id,
        chatId: message.chatId,
      });
      io.to(`user-${user.id}`).emit("message_removed", {
        id: message.id,
        chatId: message.chatId,
      });
    } catch (err) {
      ulogger.error(`on message removed error: ${err}`);
    }
  };
