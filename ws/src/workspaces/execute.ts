import {
  db,
  getWorkspace,
  Model,
  ServerToClientEvents,
  workspaces,
} from "@aleria/db";
import { eq } from "drizzle-orm";
import { io, SocketClient } from "../";
import { sendMessage } from "../chats/send";
import type { Logger } from "../logger";
import type { User } from "../socket";
import { getExecuteSystemPrompt } from "./prompts";

type Payload = { workspaceId: string; model: Model };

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
  const { workspaceId, model } = payload;

  io.in(`user-${userId}`).socketsJoin(`chat-${workspaceId}`);

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`workspace-${workspaceId}`).emit(eventName, payload);
  };

  const workspace = await getWorkspace(workspaceId);

  if (workspace) {
    if (workspace.status !== "executing") {
      await db
        .update(workspaces)
        .set({ status: "executing", executeStart: new Date(Date.now()) })
        .where(eq(workspaces.id, workspaceId));
    }

    sendMessage({
      chatId: workspaceId,
      withActions: true,
      model: model === "llama" ? "llama" : "aleria2_5",
      // model: "llama",
      chatKind: "workspace",
      user: { id: userId },
      role: "system",
      content: getExecuteSystemPrompt(workspace, autonomus),
      socket,
    });

    emit("workspace_updated", {
      workspaceId,
    });
  }
}

export const onExecute =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) =>
    await executePlan({ payload, userId: user.id, socket });
