import {
  db,
  getChatMessages,
  getWorkspace,
  messages,
  steps,
  workspaces,
} from "@aleria/db";
import { and, eq, gte, sql } from "drizzle-orm";
import { io } from "..";
import type { Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  workspaceId: string;
  stepId: string;
  messageId: string;
};

export const onStepRevert =
  (user: User, ulogger: Logger) => async (payload: Payload) => {
    const { workspaceId, messageId, stepId } = payload;

    const workspace = await getWorkspace(workspaceId);
    const step = workspace?.steps.find(({ id }) => id === stepId);
    const wsMessages = await getChatMessages(workspaceId);
    const message = wsMessages.find(({ id }) => messageId === id);

    if (workspace && step && message) {
      await db.transaction(async (tx) => {
        if (workspace.status === "completed") {
          await tx
            .update(workspaces)
            .set({ status: "executing" })
            .where(eq(workspaces.id, workspace.id));
        }

        await tx
          .update(steps)
          .set({ completed: false })
          .where(
            and(
              gte(steps.order, step?.order),
              eq(steps.workspaceId, workspaceId),
            ),
          );

        await tx
          .update(messages)
          .set({ role: sql.raw(`CONCAT(role, '_archived')`) })
          .where(
            and(
              gte(messages.timestamp, message.timestamp),
              eq(messages.chatId, workspaceId),
            ),
          );
      });

      io.to(`chat-${workspaceId}`).emit("chat_cleared", {
        chatId: workspaceId,
        ids: [],
      });
    }
  };
