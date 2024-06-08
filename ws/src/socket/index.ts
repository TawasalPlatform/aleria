import { findAgents } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";

import { Server, Socket } from "socket.io";
import { wsLogger } from "../logger";
import { onAgentDeleted } from "./agent";
import { onChatCleared } from "./messages/clear";
import { onMessageEdited } from "./messages/edit";
import { onMessageReload } from "./messages/reload";

function onAny(event: string) {
  const logger = wsLogger();

  logger.debug(`event ${event}`);
}

function onDisconnect(userId: string) {
  const logger = wsLogger({ id: userId });

  logger.debug(`user disconnected`);
}

const onMessageSend = (userId: string, io: Server) => async (payload: any) => {
  const logger = wsLogger({ id: userId });

  try {
    const withUserId = { ...payload, userId };

    await sendMessage({ io, request: withUserId });
  } catch (e) {
    logger.error(`message:send error:`, { e });
  }
};

function onConnection(socket: Socket, io: Server) {
  const userId = socket.data.userId;
  const logger = wsLogger({ id: userId });

  logger.log(`user connected`, { userId });

  socket.on("message:edited", onMessageEdited(userId, io));
  socket.on("message:reload", onMessageReload(userId, io));
  socket.on("chat:cleared", onChatCleared(userId, io));
  socket.on("agent:deleted", onAgentDeleted(userId, io));
  socket.on("message:send", onMessageSend(userId, io));
  socket.on("disconnect", () => onDisconnect(userId));
}

async function auth(socket: Socket, next: Function) {
  socket.data.userId = socket.request.headers["x-user-id"];
  const userId = socket.data.userId;
  const logger = wsLogger({ id: userId });

  logger.log(`authorizing connection`, { userId });

  socket.onAny(onAny);
  socket.join(`user-${socket.data.userId}`);

  try {
    const agents = await findAgents(socket.data.userId);

    agents.forEach((agent) => socket.join(`agent-${agent.id}`));
  } catch (e) {
    logger.error("auth error", { e });
  }

  next();
}

async function handler(socket: Socket, next: Function) {
  const userId = socket.request.headers["x-user-id"];

  const logger = wsLogger({ id: userId });

  logger.log(`authorizing connection`, { userId });
  try {
    await next();
  } catch (e) {
    logger.error("handler error", { e });
  }
}

export function startSocket(io: Server) {
  io.use(auth);
  io.use(handler);
  io.on("connection", (socket) => onConnection(socket, io));
}
