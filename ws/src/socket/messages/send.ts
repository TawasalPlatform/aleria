import { availableActions } from "@aleria/actions/prompts/actions";
import {
  getAgentMessages,
  getFeed,
  getUserById,
  upsertMessage,
  type Model,
} from "@aleria/db";
import { get as getChat } from "@aleria/ws/src/chat/get";
import { getRequest } from "@aleria/ws/src/chat/getRequest";
import { wsLogger } from "@aleria/ws/src/logger";
import { nanoid } from "nanoid";
import { Server } from "socket.io";

type Props = {
  io: Server;
  request: {
    id?: string;
    agentId: string | null;
    content: string;
    role: string;
    userId: string;
    withActions?: boolean;
    model?: Model;
    additionalSysPrompt?: string;
  };
};

export const onMessageSend =
  (userId: string, io: Server) => async (payload: any) => {
    const logger = wsLogger({ id: userId });

    try {
      const withUserId = { ...payload, userId };

      await sendMessage({ io, request: withUserId });
    } catch (e) {
      logger.error(`message:send error:`, { e });
    }
  };

export async function sendMessage({ io, request }: Props) {
  const {
    agentId = null,
    content,
    userId,
    role = "user",
    withActions,
    model = "aleria",
  } = request;

  const logger = wsLogger({ id: userId });
  console.log({ request });

  const incomingMessageId = request.id || nanoid();

  //FIXME: eventName: string = BAD
  const emit = (eventName: string, payload?: any) => {
    if (agentId === null) {
      io.to(`user-${userId}`).emit(eventName, payload);
    } else {
      io.in(`user-${userId}`).socketsJoin(`agent-${agentId}`);
      io.to(`agent-${agentId}`).emit(eventName, payload);
    }
  };

  const messages =
    agentId === null ? await getFeed(userId) : await getAgentMessages(agentId);

  const [message] = await upsertMessage({
    id: incomingMessageId,
    agentId,
    userId,
    role,
    content,
  });

  if (message.role === "user" && message.userId) {
    const user = await getUserById(message.userId);
    emit("message_new", { ...message, user });
  } else {
    emit("message_new", message);
  }

  const body = await getRequest({
    messages: messages.map(({ content, role }) => ({
      role,
      content: content || "",
    })),
    message: { role, content },
    withActions,
    userId,
    agentId,
  });

  const responseMessageId = nanoid();

  const completion = await getChat({
    body,
    userId,
    model,
    cbs: {
      onStart: async () => {
        emit("message_stream-started", { agentId, id: responseMessageId });
      },

      onToken: (token, acc) => {
        emit("message_stream-chunk", {
          id: responseMessageId,
          agentId,
          token,
          acc,
          role: "assistant",
        });
      },
    },
  });

  logger.debug("content: ", { content: completion });

  if (completion) {
    try {
      const responseMessage = {
        id: responseMessageId,
        content: completion,
        agentId,
        role: "assistant",
        userId,
      };

      const message = await upsertMessage(responseMessage);

      logger.debug("response message", { message });

      emit("message_stream-finish", responseMessage);
    } catch (e) {
      logger.error("onFinish error: ", { e });
    }

    const calls = extractActionCalls(completion, userId);

    if (!calls?.length) {
      logger.debug("no actions requested, finishing");
      return;
    }

    logger.debug("detected action calls, executing", { calls });

    for (const { name, params } of calls) {
      const actionMessageId = nanoid();

      emit("message_stream-started", { id: actionMessageId });

      const actionMessage = {
        id: actionMessageId,
        content: JSON.stringify({
          params,
        }),
        agentId,
        role: name,
        userId,
      };

      const [message] = await upsertMessage(actionMessage);
      emit("message_new", message);

      logger.debug(`requested action ${name} with params`, params);

      if (availableActions.includes(name)) {
        const result = await fetch(`${process.env.ACTIONS_URL}/${name}`, {
          method: "POST",
          body: JSON.stringify({
            params,
            userId,
            agentId,
          }),
          headers: {
            Accept: "application/json",
          },
        });

        const json = await result.json();
        logger.debug("action call result: ", { json });

        try {
          await sendMessage({
            io,
            request: {
              model,
              id: actionMessageId,
              agentId,
              userId,
              role: name,
              content: JSON.stringify({
                params,
                result: json.data,
                requestId: responseMessageId,
              }),
              withActions: false,
            },
          });
        } catch (e) {
          logger.error("error occured sending action result", { e });
        }
      }

      logger.debug("executed action", { name, params });
    }

    logger.debug("executed actions", { calls });
  }
}

function extractParams(params: string | object) {
  const logger = wsLogger();

  if (typeof params === "string") {
    try {
      return JSON.parse(params);
    } catch (e) {
      logger.error("tried to extract params", { e, params });

      return params;
    }
  }

  return params;
}

// FIXME: remove this shit
const extractActionCalls = (
  completion: string,
  userId?: string,
): any[] | undefined => {
  const logger = wsLogger({ id: userId! });

  logger.log("extract action calls", { completion });

  try {
    completion = completion.trim();

    const pattern = /<functioncall>[\s\S]*?<\/functioncall>/gs;
    const matches = completion.match(pattern);

    if (!matches) return;

    const res: { name: string; params: object }[] = [];

    for (const match of matches) {
      try {
        const matchValue = match.substring(
          "<functioncall>".length,
          match.length - "</functioncall>".length,
        );

        logger.debug("parsing match", { matchValue });

        const { name, params: rawParams } = JSON.parse(matchValue);
        const params = extractParams(rawParams);

        res.push({ name, params });
      } catch (e) {
        logger.debug(`action call extraction error: ${e}`);
      }
    }

    if (res.length > 0) return res;

    return;
  } catch (e) {
    logger.debug(`action call extraction error: ${e}`);
  }
};
