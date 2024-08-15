import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

import { serve } from "@hono/node-server";
import { Hono } from "hono";

import {
  type ClientToServerEvents,
  type InterServerEvents,
  type ServerToClientEvents,
  type SocketData,
} from "@aleria/db";

import { wsLogger } from "@aleria/ws/src/logger";
import { Server as HttpServer } from "http";
import { Socket, Server as WebSocketServer } from "socket.io";
import api from "./api";
import { emitter as internalEmitter } from "./internal-events";
import { startSocket } from "./socket";

export type SocketServer = WebSocketServer<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export type SocketClient = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

const app = new Hono();
const logger = wsLogger();

app.get("/", (c) => {
  return c.text("ws ok");
});

app.route("/api", api);

app.notFound((c) => {
  return c.text("not found", 404);
});

app.onError((err, c) => {
  logger.error("global error", err);

  return c.text("internal error", 500);
});

const port = process.env.WS_PORT || 4445;
const server = serve(
  {
    port: Number(port),
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
  },
);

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
  const { event, payload } = await c.req.json();

  logger.debug("send-event-user", { event, payload });

  io.to(`user-${payload?.userId}`).emit(event, payload);
  internalEmitter.emit(event, payload);

  return c.json({ status: "emitted" });
});

app.post("/send-event-chat", async (c) => {
  const { chatId, event, payload } = await c.req.json();

  logger.debug("send-event-chat", { event, payload, chatId });

  io.to(`chat-${payload?.chatId}`).emit(event, payload);
  internalEmitter.emit(event, payload);

  return c.json({ status: "emitted" });
});
