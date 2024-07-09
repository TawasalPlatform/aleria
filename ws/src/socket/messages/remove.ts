import { db, messages } from "@aleria/db";
import { eq } from "drizzle-orm";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onMessageRemoved =
  (userId: string, io: Server) =>
  async (payload: { agentId: string; id: string }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on message remove", payload);

    try {
      await db.delete(messages).where(eq(messages.id, payload.id));

      io.to(`agent-${payload.agentId}`).emit("message_removed", payload);
      io.to(`user-${userId}`).emit("message_removed", payload);
    } catch (err) {
      logger.error(`on message removed error: ${err}`);
    }
  };
