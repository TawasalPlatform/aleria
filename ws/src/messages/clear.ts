import { db, messages } from "@aleria/db";
import { inArray } from "drizzle-orm";
import { io } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  ids: string[];
};

export const onChatCleared =
  (user: User, ulogger: Logger) => async (payload: Payload) => {
    ulogger.log("on chat clear", payload);

    try {
      await db
        .update(messages)
        .set({ archived: true })
        .where(inArray(messages.id, payload.ids));

      if (!payload.chatId) {
        io.to(`user-${user.id}`).emit("chat_cleared", payload);
      }

      io.to(`chat-${payload.chatId}`).emit("chat_cleared", payload);
    } catch (err) {
      ulogger.error(`on chat clear error: ${err}`);
    }
  };
