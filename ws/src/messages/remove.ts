import { db, messages } from "@aleria/db";
import { eq } from "drizzle-orm";
import { io } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId: string;
  id: string;
};

export const onMessageRemoved =
  (user: User, ulogger: Logger) => async (payload: Payload) => {
    ulogger.log("on message remove", payload);

    try {
      await db
        .update(messages)
        .set({ archived: true })
        .where(eq(messages.id, payload.id));

      io.to(`chat-${payload.chatId}`).emit("message_removed", payload);
      io.to(`user-${user.id}`).emit("message_removed", payload);
    } catch (err) {
      ulogger.error(`on message removed error: ${err}`);
    }
  };
