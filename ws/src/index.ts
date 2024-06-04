import "dotenv/config";

import { serve } from "@hono/node-server";
import { Hono } from "hono";

import { wsLogger } from "@aleria/ws/src/logger";
import { Server as HttpServer } from "http";
import { Server as WebSocketServer } from "socket.io";
import { startSocket } from "./socket";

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

const port = process.env.PORT || 4445;
const server = serve({
  port: Number(port),
  fetch: app.fetch,
});

logger.log("started", { port });

const io = new WebSocketServer(server as HttpServer, {
  serveClient: false,
  cors: {
    origin: "*",
    allowedHeaders: ["*"],
  },
});

startSocket(io);

app.post("/send-event-user", async (c) => {
  const { user_id, event, payload } = await c.req.json();

  logger.debug("send-event-user", { event, payload, user_id });

  // it don't work, why?
  io.to(`user-${user_id}`).emit(event, payload);

  return c.json({ status: "emitted" });
});

app.post("/send-event-agent", async (c) => {
  const { agentId, event, payload } = await c.req.json();

  logger.debug("send-event-agent", { event, payload, agentId });

  // it don't work, why?
  io.to(`agent-${agentId}`).emit(event, payload);

  return c.json({ status: "emitted" });
});
