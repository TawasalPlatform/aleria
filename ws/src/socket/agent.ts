import { agents, db, docsToAgents, usersToAgents } from "@aleria/db";
import { eq } from "drizzle-orm";
import { Server } from "socket.io";
import { wsLogger } from "../logger";

export const onAgentDeleted =
  (userId: string, io: Server) => async (payload: { agentId: string }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on agent delete", { payload });

    try {
      await db.transaction(async (tx) => {
        await tx
          .delete(usersToAgents)
          .where(eq(usersToAgents.agentId, payload.agentId));
        await tx
          .delete(docsToAgents)
          .where(eq(docsToAgents.agentId, payload.agentId));
        await tx.delete(agents).where(eq(agents.id, payload.agentId));
      });

      io.to(`agent-${payload.agentId}`).emit("agent_deleted", payload);
    } catch (e) {
      logger.error("on agent delete error", { e });
    }
  };
