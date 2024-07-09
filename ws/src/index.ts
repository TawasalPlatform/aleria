import "dotenv/config";

import { serve } from "@hono/node-server";
import { Hono } from "hono";

import type {
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData,
} from "@aleria/db";
import { wsLogger } from "@aleria/ws/src/logger";
import EventEmitter from "events";
import { Server as HttpServer } from "http";
import { Socket, Server as WebSocketServer } from "socket.io";
import { startSocket } from "./socket";

export type SocketServer = WebSocketServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export type SocketClient = Socket<
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData
>;

const app = new Hono();
const logger = wsLogger();

app.get("/", (c) => {
  return c.text("Hello Hono WebSocket!");
});

// Next up handling head errors
// app.notFound((c) => {
//   return c.text("Not found!");
// });

// app.onError((err, c) => {
//   logger.error(err);
//   return c.text("Error!");
// });
export const internalEmitter = new EventEmitter();

const port = process.env.PORT || 4445;
const server = serve({
  port: Number(port),
  fetch: app.fetch,
});

logger.log("started", { port });

export const io = new WebSocketServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(server as HttpServer, {
  serveClient: false,
  cors: {
    origin: [process.env.PUBLIC_URL || "*"],
    credentials: true,
  },
});

startSocket(io);

app.post("/send-event-user", async (c) => {
  const { user_id, event, payload } = await c.req.json();

  logger.debug("send-event-user", { event, payload, user_id });

  io.to(`user-${user_id}`).emit(event, payload);
  internalEmitter.emit(event, payload);

  return c.json({ status: "emitted" });
});

app.post("/send-event-agent", async (c) => {
  const { agentId, event, payload } = await c.req.json();

  logger.debug("send-event-agent", { event, payload, agentId });

  io.to(`agent-${agentId}`).emit(event, payload);

  return c.json({ status: "emitted" });
});
