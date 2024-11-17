import {
  getChatMessages,
  getFeed,
  getTeamMessages,
  getUserById,
  upsertMessage,
  type ChatKind,
  type Model,
  type ServerToClientEvents,
} from "@aleria/db";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import {
  extractActionCalls,
  getContentWithoutFunctionCall,
} from "@aleria/ws/src/lib/extracts";
import { getMessagesByChatKind } from "@aleria/ws/src/lib/getMessagesByChatKind";
import { wsLogger, type Logger } from "@aleria/ws/src/logger";
import { nanoid } from "nanoid";
import { SocketClient, io } from "../";
import type { User } from "../socket";

type Request = {
  id?: string | null;
  chatId: string | null | undefined;
  content: string;
  role: string;
  withActions?: boolean;
  teamId?: string;
  model?: Model;
  additionalSysPrompt?: string;
  chatKind?: ChatKind | null;
  user: User;
  socket?: SocketClient;
  attachments?: string[];
};

export const onMessageSend =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: any) => {
    try {
      await sendMessage({ ...payload, userId: user.id, user, socket });
    } catch (e) {
      ulogger.error(`message:send error:`, { e });
    }
  };

export async function getMessages(
  chatId: string | null | undefined,
  userId: string,
  teamId: string | undefined,
) {
  if (teamId) {
    return getTeamMessages(teamId);
  }

  if (!chatId && !teamId) {
    return getFeed(userId);
  } else {
    return getChatMessages(chatId);
  }
}

export async function sendMessage(request: Request) {
  const {
    chatId = null,
    content,
    role = "user",
    teamId,
    model = "aleria",
    chatKind,
    user,
    socket,
    attachments,
  } = request;

  const ulogger = wsLogger(user) as Logger;
  const incomingMessageId = request.id || nanoid();

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    // if (teamId) {
    //   io.to(`team-${payload.teamId}`).emit(eventName, payload);
    if (!chatId && !teamId) {
      io.to(`user-${user.id}`).emit(eventName, payload);
    } else {
      io.in(`user-${user.id}`).socketsJoin(`chat-${chatId}`);
      io.to(`chat-${chatId}`).emit(eventName, payload);
    }
  };

  const messages = (await getMessages(chatId, user.id, teamId)) || [];

  const [message] = await upsertMessage({
    id: incomingMessageId,
    chatId,
    userId: user.id,
    role,
    content,
    teamId,
    model,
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
      model,
    };

    const [message] = await upsertMessage(attachMessage);

    emit("message_new", message);
  }

  const messagesByChatKind = await getMessagesByChatKind({
    messages: messages.map(({ content, role }) => ({
      role,
      content: content!,
    })),
    message: { role, content },
    attachments,
    chatKind,
    chatId,
    userId: user.id,
    model,
  });

  const responseMessageId = nanoid();

  const responseMessage = {
    id: responseMessageId,
    content: "",
    chatId,
    teamId,
    role: "assistant",
    userId: user.id,
    model,
  };

  await upsertMessage(responseMessage);

  emit("message_new", responseMessage);

  const completion = await getChat({
    body: {
      messages: messagesByChatKind,
      max_tokens: 8192,
      stream: true,
    },
    chatId,
    userId: user.id,
    model,
    cbs: {
      onStart: async (controller) => {
        emit("message_stream-started", { chatId, id: responseMessageId });
        if (socket) {
          socket.data.fetchControllers[
            `${chatId || "feed"}:${responseMessageId}`
          ] = controller;
        }
      },

      onToken: (token, acc) => {
        emit("message_stream-chunk", {
          id: responseMessageId,
          chatId,
          token,
          acc,
          role: "assistant",
        });
      },

      onAbort: async (acc) => {
        const responseMessage = {
          id: responseMessageId,
          content: acc,
          chatId,
          teamId,
          role: "assistant",
          userId: user.id,
          model,
        };

        emit("message_stream-aborted", {
          id: responseMessageId,
          chatId,
        });

        await upsertMessage(responseMessage);
      },
    },
  });

  ulogger.debug("content: ", { completion });

  if (completion) {
    try {
      const responseMessage = {
        id: responseMessageId,
        content: getContentWithoutFunctionCall(completion),
        chatId,
        teamId,
        role: "assistant",
        userId: user.id,
        model,
      };

      const message = await upsertMessage(responseMessage);

      ulogger.debug("response message", { message });
      emit("message_stream-finish", responseMessage);
    } catch (e) {
      ulogger.error("onFinish error: ", { e });
    }

    try {
      const calls = extractActionCalls(completion, ulogger);

      if (!calls?.length) {
        ulogger.debug("no actions requested, finishing");
        return;
      }

      ulogger.debug("detected action calls, executing", { calls });

      await Promise.all(
        calls.map(async ({ name, params }) => {
          const actionMessageId = nanoid();

          emit("message_stream-started", { id: actionMessageId });

          const actionMessage = {
            id: actionMessageId,
            content: JSON.stringify({
              params,
            }),
            teamId,
            chatId,
            role: name,
            userId: user.id,
            model,
          };

          const [message] = await upsertMessage(actionMessage);

          emit("message_new", message);
          ulogger.debug(`requested action ${name} with params`, params);

          const controller = new AbortController();

          try {
            const response = await fetch(`${process.env.ACTIONS_URL}/${name}`, {
              signal: controller.signal,
              method: "post",
              body: JSON.stringify({
                params,
                userId: user.id,
                chatId,
                chatKind,
                actionMessageId,
                model,
              }),
              headers: {
                Accept: "application/json",
              },
            });

            if (socket) {
              socket.data.fetchControllers[
                `${chatId || "feed"}:${actionMessageId}`
              ] = controller;
            }

            const { result, instructions, error } = await response.json();
            ulogger.debug("action call result: ", {
              result,
              instructions,
              error,
            });

            const [updatedMessage] = await upsertMessage({
              id: actionMessageId,
              content: JSON.stringify({
                params,
                result,
                instructions,
                error,
                requestId: responseMessageId,
              }),
              role: name,
            });

            emit("message_new", updatedMessage);
          } catch (e) {
            ulogger.error("error occured sending action result", { e });
            throw e; // Re-throw the error
          }
        }),
      );

      await sendMessage({
        model,
        chatId,
        teamId,
        chatKind,
        role: "action_calls_finished",
        content: "",
        withActions: false,
        user,
        socket,
      });

      ulogger.debug("executed actions", { calls });
    } catch (error) {
      ulogger.error("error trying to extract action params", { error });

      await sendMessage({
        model,
        chatId,
        teamId,
        role: "error",
        content: JSON.stringify({
          error: String(error),
        }),
        user,
        socket,
      });
    }
  }
}
