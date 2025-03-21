import {
  type ClientToServerEvents,
  type InterServerEvents,
  type ServerToClientEvents,
  type SocketData,
  report,
} from "@aleria/db";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { wsLogger } from "@aleria/ws/src/logger";
import { routes } from "@aleria/ws/src/routes";
import { Server as HttpServer } from "http";
import { Socket, Server as WebSocketServer } from "socket.io";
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
app.use(
  "*",
  cors({
    origin: [process.env.PUBLIC_URL!, "https://aleria.cloud"],
    credentials: true,
  }),
);

// FIXME: use hono logger its much better
const logger = wsLogger();

app.get("/", (c) => {
  return c.text("zyn api ok");
});

app.route("/", routes);

app.notFound((c) => {
  if (c.req.path.startsWith("/api")) {
    return c.json({ message: "not found" }, 404);
  }

  return c.text("not found", 404);
});

app.onError(async (err, c) => {
  await report(`zyn api unhandled ${err.message}\n\n${JSON.stringify(err)}`);

  return c.text("internal server error", 500);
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
    origin: "*",
  },
});

startSocket(io);

//fixme delete this somehow after or make better idk
app.post("/send-event-user", async (c) => {
  const { event, payload } = await c.req.json();

  logger.debug("send-event-user", { event, payload });

  io.to(`user-${payload?.userId}`).emit(event, payload);
  internalEmitter.emit(event, payload);

  return c.json({ status: "emitted" });
});

app.post("/send-event-chat", async (c) => {
  const { event, payload } = await c.req.json();

  logger.debug("send-event-chat", { event, payload });

  io.to(`chat-${payload?.chatId}`).emit(event, payload);
  internalEmitter.emit(event, payload);

  return c.json({ status: "emitted" });
});
