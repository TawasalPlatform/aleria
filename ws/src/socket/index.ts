import { findAgentsWithWorkspaces, findWorkspaces, getToken } from "@aleria/db";

import { wsLogger } from "../logger";

import { onAgentDeleted } from "./agent";
import { onAction } from "./messages/action";

import {
  internalEmitter,
  type SocketClient,
  type SocketServer,
} from "../index";

import { onSummarized } from "./dataroom/summarized";
import { onUploaded } from "./dataroom/uploaded";
import { onChatCleared } from "./messages/clear";
import { onMessageEdited } from "./messages/edit";
import { onExpand } from "./messages/expand";
import { onMessageReload } from "./messages/reload";
import { onMessageRemoved } from "./messages/remove";
import { onMessageSend } from "./messages/send";
import { onShrink } from "./messages/shrink";
import { onJoined } from "./user/joined";
import { onExecute } from "./workspaces/execute";
import { onPlan, onPlanSave } from "./workspaces/plan";
import { onResult } from "./workspaces/result";

function onAny(event: string) {
  const logger = wsLogger();

  logger.debug(`event ${event}`);
}

function onDisconnect(userId: string) {
  const logger = wsLogger({ id: userId });

  logger.debug(`user disconnected`);
}

function onConnection(socket: SocketClient, io: SocketServer) {
  internalEmitter.removeAllListeners();

  const userId = socket.data.userId;
  const logger = wsLogger({ id: userId });

  logger.log(`user connected`, { userId });

  //internal listeners
  // idk maaan do we really need this?
  internalEmitter.on("dataroom_uploaded", onUploaded(userId));
  internalEmitter.on("dataroom_summarized", onSummarized(userId));
  internalEmitter.on("user_joined", onJoined(userId));
  internalEmitter.on("expand_history", onExpand(userId));
  internalEmitter.on("shrink_history", onShrink(userId));
  internalEmitter.on("action_fulfilled", onAction(userId, io));

  //external listeners
  socket.on("agent_deleted", onAgentDeleted(userId, io));

  socket.on("message_edited", onMessageEdited(userId, io));
  socket.on("message_reload", onMessageReload(userId, io));
  socket.on("message_removed", onMessageRemoved(userId, io));
  socket.on("chat_cleared", onChatCleared(userId, io));
  socket.on("message_send", onMessageSend(userId, io));

  socket.on("workspace_plan", onPlan(userId, io));
  socket.on("workspace_plan_save", onPlanSave(userId, io));
  socket.on("workspace_execute", onExecute(userId, io));
  socket.on("workspace_result", onResult(userId, io));

  socket.on("disconnect", () => onDisconnect(userId));
}

async function auth(socket: SocketClient, next: Function) {
  try {
    const token = (socket.request.headers["authorization"] as string)?.split(
      " ",
    )[1];
    if (!token) {
      return next(new Error("empty token"));
    }

    console.log("auth request", { token, h: socket.request.headers });
    const accessToken = await getToken(token);

    if (!accessToken) {
      return next(new Error("unauthorized"));
    }

    const user = accessToken.users;
    socket.data.userId = user.id;
    socket.data.user = user;
    const userId = socket.data.userId;
    const logger = wsLogger({ id: userId });

    logger.log(`authorized connection`, { userId });
    socket.data.logger = logger;

    next();
  } catch (e) {
    console.log("auth error", e);
    next(e);
  }
}

async function handler(socket: SocketClient, next: Function) {
  try {
    await next();
  } catch (e) {
    const userId = socket.data.userId;
    const logger = wsLogger({ id: userId as string });

    logger.error("unhandled error catched", { e });
  }
}

async function channels(socket: SocketClient, next: Function) {
  const logger = socket.data.logger;
  logger.log("joining channels");

  socket.onAny(onAny);
  socket.join(`user-${socket.data.userId}`);

  try {
    const agents = await findAgentsWithWorkspaces(socket.data.userId);
    const workspaces = await findWorkspaces(socket.data.userId);

    agents.forEach((agent) => socket.join(`agent-${agent.id}`));
    workspaces.forEach((workspace) => socket.join(`workspace-${workspace.id}`));
    next();
  } catch (e) {
    logger.error("auth error", { e });
    next(e);
  }
}

export function startSocket(io: SocketServer) {
  io.use(handler);
  io.use(auth);
  io.use(channels);
  io.on("connection", (socket) => onConnection(socket, io));
}
