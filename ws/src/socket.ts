import {
  accessTokens,
  db,
  getChats,
  getUserTeams,
  getWorkspaces,
  users,
} from "@aleria/db";
import { type SocketClient, type SocketServer } from "./index";

import { onAbort } from "@aleria/ws/src/chats/abort";
import { validateSessionToken } from "@aleria/ws/src/routes/auth/session";
import { eq } from "drizzle-orm";
import { onBlockGenerate } from "./books/generate";
import { onMessageSend } from "./chats/send";
import { wsLogger, type Logger } from "./logger";
import { onChatCleared } from "./messages/clear";
import { onMessageEdited } from "./messages/edit";
import { onForwardMessages } from "./messages/forward";
import { onMessageReload } from "./messages/reload";
import { onMessageRemoved } from "./messages/remove";
import { onExecute } from "./workspaces/execute";
import { onPlan } from "./workspaces/plan";

export type User = {
  id: string;
  email?: string;
};

function onAny(event: string, ...args: any) {
  const logger = wsLogger();

  logger.debug(`event ${event}`, args);
}

function onDisconnect(user: User, ulogger: Logger) {
  ulogger.debug(`user disconnected`);
}

function onConnection(socket: SocketClient) {
  socket.data.fetchControllers = {};
  const user = socket.data.user;
  const ulogger = socket.data.logger as Logger;

  ulogger.log(`user connected`, { ...user, password: null });

  socket.on("message_edited", onMessageEdited(user, ulogger, socket));
  socket.on("message_reload", onMessageReload(user, ulogger, socket));
  socket.on("message_removed", onMessageRemoved(user, ulogger));
  socket.on("forward_messages", onForwardMessages(user, ulogger, socket));
  socket.on("chat_cleared", onChatCleared(user, ulogger));
  socket.on("message_send", onMessageSend(user, ulogger, socket));
  socket.on("stop_stream", onAbort(user, ulogger, socket));

  socket.on("workspace_plan", onPlan(user, ulogger));
  socket.on("workspace_execute", onExecute(user, ulogger, socket));

  socket.on("generate_book_block", onBlockGenerate(user));

  socket.on("disconnect", () => onDisconnect(user, ulogger));
}

async function auth(socket: SocketClient, next: Function) {
  try {
    const [, token] = (
      socket.request.headers["authorization"] as string
    )?.split(" ");

    if (!token) {
      return next(new Error("empty token"));
    }

    const result = await validateSessionToken(token);

    if (result.user && result.session) {
      const user = result.user;
      const logger = wsLogger(user);

      socket.data.user = user;

      socket.data.userId = user.id;
      socket.data.logger = logger as Logger;

      logger.log(`authorized connection`, {
        user: {
          ...user,
          password: null,
        },
      });

      return next();
    }

    // DERPRECATED old token auth logic, deprecated but still here for transition from authjs
    const [accessToken] = await db
      .select()
      .from(accessTokens)
      .where(eq(accessTokens.token, token))
      .innerJoin(users, eq(accessTokens.userId, users.id));

    if (accessToken) {
      const user = accessToken.users;
      const logger = wsLogger(user);

      socket.data.user = user;

      socket.data.userId = user.id;
      socket.data.logger = logger as Logger;

      logger.log(`authorized connection`, {
        user: {
          ...user,
          password: null,
        },
      });

      return next();
    }
    ///////////////////////////////////////////////////////////////////////////////

    return next(new Error("unauthorized"));
  } catch (e) {
    console.log("auth error", e);

    next(e);
  }
}

async function logIfError(socket: SocketClient, next: Function) {
  try {
    await next();
  } catch (e) {
    const logger = socket.data.logger;

    logger.error("unhandled error catched", { e });
  }
}

async function joinChannels(socket: SocketClient, next: Function) {
  const logger = socket.data.logger;

  socket.onAny(onAny);
  socket.join(`user-${socket.data.userId}`);

  const chats = await getChats(socket.data.userId);
  const workspaces = await getWorkspaces(socket.data.userId);
  const teams = await getUserTeams(socket.data.userId);

  chats.forEach((chat) => socket.join(`chat-${chat.id}`));
  workspaces.forEach((workspace) => socket.join(`workspace-${workspace.id}`));
  teams?.forEach((team) => socket.join(`team-${team.id}`));

  next();
}

export function startSocket(io: SocketServer) {
  io.use(logIfError);
  io.use(auth);
  io.use(joinChannels);

  io.on("connection", (socket) => onConnection(socket));
}
