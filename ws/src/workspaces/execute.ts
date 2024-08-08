import { db, getWorkspace, workspaces } from "@aleria/db";
import { eq } from "drizzle-orm";
import { io, SocketClient } from "../";
import { sendMessage } from "../chats/send";
import type { Logger } from "../logger";
import type { User } from "../socket";
import { getStepSystemPrompt } from "./prompts";

type Payload = { workspaceId: string };

export const onStepExecute =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    const { workspaceId } = payload;

    io.in(`user-${user.id}`).socketsJoin(`chat-${workspaceId}`);

    const workspace = await getWorkspace(workspaceId);

    if (workspace) {
      if (workspace.status !== "executing") {
        await db
          .update(workspaces)
          .set({ status: "executing" })
          .where(eq(workspaces.id, workspaceId));
      }

      sendMessage({
        chatId: workspaceId,
        withActions: true,
        model: "llama",
        user,
        role: "system",
        content: getStepSystemPrompt(workspace),
        socket,
      });
    }
  };
