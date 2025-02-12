import {
  getChatMessages,
  getFeed,
  getUserById,
  getUserSettings,
  updateMessagesLimit,
  upsertMessage,
  type ChatKind,
  type Model,
  type ServerToClientEvents,
} from "@aleria/db";
import { wsLogger, type Logger } from "@aleria/ws/src/logger";
import notifications from "@aleria/ws/src/notifications";
import { nanoid } from "nanoid";
import { SocketClient, io } from "../";
import type { User } from "../socket";

type Request = {
  id?: string | null;
  chatId: string | null | undefined;
  content: string;
  role: string;
  teamId?: string;
  model?: Model;
  additionalSysPrompt?: string;
  chatKind?: ChatKind | null;
  user: User;
  socket?: SocketClient; // deprecated
  attachments?: string[];
  subscription?: string;
  retries?: number;
};

export const fetchControllers = new Map<string, AbortController>();

export const onMessageInsert =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: any) => {
    try {
      notifications.newMessage(payload, user);

      await insertMessage({ ...payload, userId: user.id, user });
    } catch (e) {
      ulogger.error(`message:send error:`, { e });
    }
  };

export async function getMessages(
  chatId: string | null | undefined,
  userId: string,
) {
  if (!chatId) {
    return getFeed(userId);
  } else {
    return getChatMessages(chatId);
  }
}

export async function insertMessage(request: Request) {
  const {
    chatId = null,
    content,
    role = "user",
    teamId,
    model = "aleria",
    chatKind,
    user,
    subscription,
    attachments,
    retries,
  } = request;

  const ulogger = wsLogger(user) as Logger;
  const incomingMessageId = request.id || nanoid();
  const settings = await getUserSettings(user.id);

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    if (!chatId && !teamId) {
      io.to(`user-${user.id}`).emit(eventName, payload);
    } else {
      io.in(`user-${user.id}`).socketsJoin(`chat-${chatId}`);
      io.to(`chat-${chatId}`).emit(eventName, payload);
    }
  };

  //update used messages in user's settings
  if (subscription) {
    await updateMessagesLimit(user.id);
  }

  const [message] = await upsertMessage({
    id: incomingMessageId,
    chatId,
    userId: user.id,
    role,
    content,
    teamId,
    model,
    retries,
  });

  if (message.role === "user" && message.userId) {
    const user = await getUserById(message.userId);
    emit("message_new", { ...message, user });
  } else {
    emit("message_new", message);
  }

  if (attachments && attachments.length > 0) {
    const attachMessage = {
      id: nanoid(),
      chatId,
      teamId,
      role: "user_attachments",
      userId: user.id,
      content: JSON.stringify({ attachments }),
      retries,
      model,
    };

    const [message] = await upsertMessage(attachMessage);

    emit("message_new", message);
  }
}
