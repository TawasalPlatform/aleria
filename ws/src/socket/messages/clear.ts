import { db, messages } from "@aleria/db";
import { inArray } from "drizzle-orm";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onChatCleared =
  (userId: string, io: Server) =>
  async (payload: { agentId: string | null; ids: string[] }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on chat clear", payload);

    try {
      await db.delete(messages).where(inArray(messages.id, payload.ids));
      if (payload.agentId === null) {
        io.to(`user-${userId}`).emit("chat_cleared", payload);
      }
      io.to(`agent-${payload?.agentId}`).emit("chat_cleared", payload);
    } catch (err) {
      logger.error(`on chat clear error: ${err}`);
    }
  };
