import {
  getChatMessages,
  getFeed,
  getUserById,
  getUserPlan,
  getUserSettings,
  Message,
  updateMessagesLimit,
  upsertMessage,
  type ChatKind,
  type Model,
  type ServerToClientEvents,
} from "@aleria/db";
import {
  getContentSeparatedByThinking,
  sendCompletionReport,
} from "@aleria/db/lib";
import { limits } from "@aleria/db/limits";
import { createChatName } from "@aleria/jobs/src/create-chat-name";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { checkUserAccess } from "@aleria/ws/src/chats/access";
import { extractActionCalls } from "@aleria/ws/src/lib/extracts";
import { getMessagesByChatKind } from "@aleria/ws/src/lib/getMessagesByChatKind";
import { wsLogger, type Logger } from "@aleria/ws/src/logger";
import notifications from "@aleria/ws/src/notifications";
import { nanoid } from "nanoid";
import { io, SocketClient } from "../";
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
  /** @deprecated */
  socket?: SocketClient;
  attachments?: string[];
  retries?: number;
};

export const fetchControllers = new Map<string, AbortController>();
export const onMessageSend = (user: User) => async (payload: any) => {
  const ulogger = wsLogger(user) as Logger;

  try {
    notifications.newMessage(payload, user);

    await sendMessage({ ...payload, userId: user.id, user });
  } catch (e: any) {
    try {
      const json = JSON.parse(e.message as string);

      if (
        json.code === 400 &&
        json.message.includes("maximum context length is")
      ) {
        await sendMessage({
          user,
          chatId: payload.chatId,
          role: "context_overload",
          content:
            '{ "instructions": "suggest to clean up not used messages" }',
        });
      }
    } catch (e: any) {
      ulogger.error("error trying to parse json", e);

      await sendCompletionReport({
        message: `generate completion failed: ${e}`,
        user,
        chatId: payload.chatId,
        origin: "chat",
      });
    }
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

function getRoleAndContent({ role, content, model }: Message) {
  const [thoughts, response] = getContentSeparatedByThinking(
    model as Model,
    content!,
    false,
    role,
  );

  function getThoughtsOrResponse() {
    if (model === "aleria_thinking" && role === "assistant" && !response) {
      return thoughts!;
    }

    return response!;
  }

  return {
    role,
    content: getThoughtsOrResponse(),
  };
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
    retries = 0,
  } = request;

  if (chatId && !(await checkUserAccess({ chatId, userId: user.id }))) return;
  if (retries >= 3 && chatKind !== "workflow") return;

  const ulogger = wsLogger(user) as Logger;
  const incomingMessageId = request.id || nanoid();
  const settings = await getUserSettings(user.id);
  const plan = await getUserPlan(user.id);

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    if (!chatId && !teamId) {
      io.to(`user-${user.id}`).emit(eventName, payload);
    } else {
      io.in(`user-${user.id}`).socketsJoin(`chat-${chatId}`);
      io.to(`chat-${chatId}`).emit(eventName, payload);
    }
  };

  if (plan === "lite" || plan === "pro") {
    const settings = await updateMessagesLimit(user.id);

    if (settings?.messagesUsed === limits[plan].messages) {
      // fixme: why fetch? use invoke job
      await fetch(`${process.env.NEXT_PUBLIC_JOBS_API_URL}/reset-limits`, {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
        }),
        headers: {
          Accept: "application/json",
        },
      });
    }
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

  const messages = (await getMessages(chatId, user.id)) || [];
  const messagesByChatKind = await getMessagesByChatKind({
    messages: messages
      .filter(({ content }) => !!content)
      .map(getRoleAndContent),
    chatKind,
    chatId,
    userId: user.id,
    model,
    plan: plan || "lite",
  });

  if (messages.length === 1 && chatKind === "notes" && chatId) {
    createChatName.invoke({ chatId });
  }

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
      stream: true,
    },
    chatId,
    userId: user.id,
    model,
    user,
    responseMessageId,
    onStart: async () => {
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
  });

  if (completion) {
    try {
      const responseMessage = {
        id: responseMessageId,
        content: completion,
        chatId,
        teamId,
        role: "assistant",
        userId: user.id,
        model,
      };

      const [message] = await upsertMessage(responseMessage);

      ulogger.debug("response message", { message });
      emit("message_stream-finish", message);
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
        retries: retries + 1,
        role: "action_calls_finished",
        content: "",
        user,
      });

      ulogger.debug("executed actions in chat " + chatId, { calls });
    } catch (error: any) {
      ulogger.error("error trying to extract action params", { error });
      if (error.message.includes("maximum context length is")) {
        await sendMessage({
          user,
          chatId,
          role: "context_overload",
          content:
            '{ "instructions": "suggest to clean up not used messages" }',
        });
      } else {
        await sendMessage({
          model,
          chatId,
          teamId,
          role: "error",
          retries: retries + 1,
          content: JSON.stringify({
            error: String(error),
          }),
          user,
        });
      }
    }

    if (model === "aleria_thinking" && !completion.includes("</think>")) {
      await sendMessage({
        model,
        chatId,
        teamId,
        chatKind,
        retries: retries + 1,
        role: "continue_thinking",
        content:
          '{ "instructions": "continue exactly where you stopped, you stopped because of technical limitations, just continue words as is, dont overthink it, just continue as is" }',
        user,
      });
    }
  }
}
