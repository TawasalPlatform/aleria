import { chats, db, docsToChats, usersToChats } from "@aleria/db";
import { eq } from "drizzle-orm";
import { io } from "..";
import { type Logger } from "../logger";
import type { User } from "../socket";

export const onChatDeleted =
  (user: User, ulogger: Logger) => async (payload: { chatId: string }) => {
    ulogger.log("on chat delete", { payload });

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

      ulogger.debug("chat deleted", payload);

      io.to(`chat-${payload.chatId}`).emit("chat_deleted", payload);
    } catch (e) {
      ulogger.error("on chat delete error", { e });
    }
  };
