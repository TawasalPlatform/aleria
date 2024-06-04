import { db, messages } from "@aleria/db";
import { eq } from "drizzle-orm";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onChatCleared =
  (userId: string, io: Server) => async (payload: { agentId: string }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on chat clear", payload);

    try {
      await db.delete(messages).where(eq(messages.agentId, payload.agentId));

      io.to(`agent-${payload.agentId}`).emit("chat:cleared", payload);
    } catch (e) {
      logger.error("on chat clear error", payload);
    }
  };
