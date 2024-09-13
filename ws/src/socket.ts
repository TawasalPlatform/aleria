import { getChats, getToken, getUserTeams, getWorkspaces } from "@aleria/db";
import { type SocketClient, type SocketServer } from "./index";

import { onAbort } from "@/chats/abort";
import { onBlockGenerate } from "./books/generate";
import { onChatDeleted } from "./chats/delete";
import { onMessageSend } from "./chats/send";
import {
  onDataroomCreateDatabase,
  onDataroomSyncDatabase,
} from "./dataroom/database";
import { wsLogger, type Logger } from "./logger";
import { onChatCleared } from "./messages/clear";
import { onMessageEdited } from "./messages/edit";
import { onMessageReload } from "./messages/reload";
import { onMessageRemoved } from "./messages/remove";
import { onStepExecute } from "./workspaces/execute";
import { onPlan, onPlanSave } from "./workspaces/plan";
import { onStepRevert } from "./workspaces/revert";

export type User = {
  id: string;
  email: string;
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

  ulogger.log(`user connected`, user);

  // external listeners
  socket.on("chat_deleted", onChatDeleted(user, ulogger));

  socket.on("message_edited", onMessageEdited(user, ulogger, socket));
  socket.on("message_reload", onMessageReload(user, ulogger, socket));
  socket.on("message_removed", onMessageRemoved(user, ulogger));
  socket.on("chat_cleared", onChatCleared(user, ulogger));
  socket.on("message_send", onMessageSend(user, ulogger, socket));
  socket.on("stop_stream", onAbort(user, ulogger, socket));

  socket.on(
    "dataroom_create_database",
    onDataroomCreateDatabase(user, ulogger, socket),
  );
  socket.on(
    "dataroom_sync_database",
    onDataroomSyncDatabase(user, ulogger, socket),
  );

  socket.on("workspace_plan", onPlan(user, ulogger));
  socket.on("workspace_plan_save", onPlanSave(user, ulogger));
  socket.on("workspace_revert", onStepRevert(user, ulogger));
  socket.on("workspace_execute_step", onStepExecute(user, ulogger, socket));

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

    const accessToken = await getToken(token);

    if (!accessToken) {
      return next(new Error("unauthorized"));
    }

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

    next();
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
