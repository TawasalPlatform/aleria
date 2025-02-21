import {
  db,
  getWorkflow,
  Model,
  ServerToClientEvents,
  workflows,
} from "@aleria/db";
import { eq } from "drizzle-orm";
import { io, SocketClient } from "../";
import { sendMessage } from "../chats/send";
import type { Logger } from "../logger";
import type { User } from "../socket";
import { getExecuteSystemPrompt } from "./prompts";

export type Payload = { workflowId: string; model: Model };

export async function executePlan({
  payload,
  userId,
  socket,
  autonomus,
}: {
  payload: Payload;
  userId: string;
  socket?: SocketClient;
  autonomus?: boolean;
}) {
  const { workflowId, model } = payload;

  io.in(`user-${userId}`).socketsJoin(`workflow-${workflowId}`);

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`workflow-${workflowId}`).emit(eventName, payload);
  };

  const workflow = await getWorkflow(workflowId);

  if (workflow) {
    if (workflow.status !== "executing") {
      await db
        .update(workflows)
        .set({ status: "executing", executeStart: new Date(Date.now()) })
        .where(eq(workflows.id, workflowId));
    }

    sendMessage({
      chatId: workflowId,
      model,
      chatKind: "workflow",
      user: { id: userId },
      role: "system",
      content: await getExecuteSystemPrompt(workflow, autonomus),
      socket,
    });

    emit("workflow_updated", {
      workflowId,
    });
  }
}

export const onExecute =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) =>
    await executePlan({ payload, userId: user.id, socket });
