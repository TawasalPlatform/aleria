import {
  getChatMessages,
  getFeed,
  getUserById,
  getUserSettings,
  getUserSubscription,
  updateMessagesLimit,
  upsertMessage,
  type ChatKind,
  type Model,
  type ServerToClientEvents,
} from "@aleria/db";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { checkUserAccess } from "@aleria/ws/src/chats/access";
import { extractActionCalls } from "@aleria/ws/src/lib/extracts";
import { getMessagesByChatKind } from "@aleria/ws/src/lib/getMessagesByChatKind";
import { wsLogger, type Logger } from "@aleria/ws/src/logger";
import notifications from "@aleria/ws/src/notifications";
import { addMilliseconds, parseISO } from "date-fns";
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
  retries?: number;
};

export const fetchControllers = new Map<string, AbortController>();

export const onMessageSend =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: any) => {
    try {
      notifications.newMessage(payload, user);

      await sendMessage({ ...payload, userId: user.id, user });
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

export async function sendMessage(request: Request) {
  const {
    chatId = null,
    content,
    role = "user",
    teamId,
    model = "aleria",
    chatKind,
    user,
    attachments,
    retries,
  } = request;

  if (chatId && !(await checkUserAccess({ chatId, userId: user.id }))) return;

  const ulogger = wsLogger(user) as Logger;
  const incomingMessageId = request.id || nanoid();
  const settings = await getUserSettings(user.id);
  const subscription = await getUserSubscription(user.id);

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

  const messages = (await getMessages(chatId, user.id)) || [];
  const messagesByChatKind = await getMessagesByChatKind({
    messages: messages
      .filter(({ content }) => !!content)
      .map(({ content, role }) => ({
        role,
        content: content!,
      })),
    message: { role, content },
    attachments,
    chatKind,
    chatId,
    userId: user.id,
    model,
    subscription,
    // voiceLang: settings?.voiceLang,
  });

  const responseMessageId = nanoid();

  const responseMessage = {
    id: responseMessageId,
    content: "",
    chatId,
    teamId,
    role: model.startsWith("aleria_th") ? "assistant_th" : "assistant",
    userId: user.id,
    retries,
    model,
  };

  await upsertMessage(responseMessage);

  emit("message_new", responseMessage);

  const completion = await getChat({
    body: {
      messages: messagesByChatKind,
      max_tokens: 30000,
      stream: true,
    },
    chatId,
    userId: user.id,
    model,
    user,
    responseMessageId,
    onStart: async (controller) => {
      emit("message_stream-started", { chatId, id: responseMessageId });
    },

    onToken: (token, acc) => {
      emit("message_stream-chunk", {
        id: responseMessageId,
        chatId,
        userId: user.id,
        token,
        acc,
        voiceType: settings?.voiceType,
        // voiceLang: settings?.voiceLang,
        role: model.startsWith("aleria_th") ? "assistant_th" : "assistant",
      });
    },

    onAbort: async (acc) => {
      const responseMessage = {
        id: responseMessageId,
        content: acc,
        chatId,
        teamId,
        retries,
        role: model.startsWith("aleria_th") ? "assistant_th" : "assistant",
        userId: user.id,
        model,
      };

      emit("message_stream-aborted", {
        id: responseMessageId,
        chatId,
      });

      await upsertMessage(responseMessage);
    },
  });

  if (completion) {
    try {
      const responseMessage = {
        id: responseMessageId,
        content: completion,
        chatId,
        teamId,
        role: model.startsWith("aleria_th") ? "assistant_th" : "assistant",
        userId: user.id,
        model,
        retries,
      };

      const [message] = await upsertMessage(responseMessage);

      ulogger.debug("response message", { message });
      emit("message_stream-finish", message);

      if (model.startsWith("aleria_th")) {
        try {
          const summaryId = nanoid();

          const summaryMessage = {
            id: summaryId,
            content: "",
            chatId,
            teamId,
            role: "assistant",
            userId: user.id,
            model: model,
            retries,
            timestamp: addMilliseconds(
              parseISO(message.timestamp),
              1,
            ).toISOString(),
          };

          await upsertMessage(summaryMessage);

          emit("message_new", summaryMessage);

          const thinkingSummary = await getChat({
            body: {
              messages: [
                { role: "assistant", content: completion },
                {
                  role: "system",
                  content:
                    "extract final specific answer. if here is statement and if it is correct, provide extracted, if not – continue thinking. make sure to save all artifacts such as code or tables. wrap latex into $$ syntax.",
                },
              ],
              max_tokens: 8192,
              stream: true,
            },
            chatId,
            userId: user.id,
            user,
            model,
            responseMessageId: summaryId,
            onStart: async (controller) => {
              emit("message_stream-started", { chatId, id: summaryId });
            },

            onToken: (token, acc) => {
              emit("message_stream-chunk", {
                id: summaryId,
                chatId,
                userId: user.id,
                token,
                acc,
                voiceType: settings?.voiceType,
                // voiceLang: settings?.voiceLang,
                role: model.startsWith("aleria_th")
                  ? "assistant_th"
                  : "assistant",
              });
            },

            onAbort: async (acc) => {
              const responseMessage = {
                id: summaryId,
                content: acc,
                chatId,
                teamId,
                retries,
                role: model.startsWith("aleria_th")
                  ? "assistant_th"
                  : "assistant",
                userId: user.id,
                model,
              };

              emit("message_stream-aborted", {
                id: summaryId,
                chatId,
              });

              await upsertMessage(responseMessage);
            },
          });

          await upsertMessage({ ...summaryMessage, content: thinkingSummary });
          emit("message_stream-finish", summaryMessage);
        } catch (error) {
          ulogger.error("error trying request reflection", { error });
        }
      }
    } catch (e) {
      ulogger.error("onFinish error: ", { e });
    }

    try {
      const calls = extractActionCalls(completion, ulogger);

      if (!calls?.length) return;

      ulogger.debug("detected action calls, executing", { calls });

      await Promise.all(
        calls.map(async ({ name, params }) => {
          const actionMessageId = nanoid();

          emit("message_stream-started", { id: actionMessageId });

          const actionMessage = {
            id: actionMessageId,
            content: JSON.stringify({
              name,
              params,
            }),
            teamId,
            chatId,
            retries,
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

            fetchControllers.set(
              `${chatId || "feed"}:${actionMessageId}`,
              controller,
            );

            const { result, instructions, error } = await response.json();
            ulogger.debug("action call result: ", {
              result,
              instructions,
              error,
            });

            const [updatedMessage] = await upsertMessage({
              id: actionMessageId,
              content: JSON.stringify({
                name,
                params,
                result,
                instructions,
                error,
                requestId: responseMessageId,
              }),
              retries,
              role: name,
            });

            emit("message_new", updatedMessage);
          } catch (e) {
            ulogger.error("error occured sending action result", { e });
            throw e; // Re-throw the error
          } finally {
            fetchControllers.delete(`${chatId || "feed"}:${actionMessageId}`);
          }
        }),
      );

      await sendMessage({
        model,
        chatId,
        teamId,
        chatKind,
        retries,
        role: "action_calls_finished",
        content: "",
        user,
      });

      ulogger.debug("executed actions in chat " + chatId, { calls });
    } catch (error) {
      ulogger.error("error trying to extract action params", { error });

      await sendMessage({
        model,
        chatId,
        teamId,
        retries,
        role: "error",
        content: JSON.stringify({
          error: String(error),
        }),
        user,
      });
    }
  }
}
