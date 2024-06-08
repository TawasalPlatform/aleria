import * as actions from "@aleria/actions";
import { add, get as getMessages, update } from "@aleria/db";
import { get as getChat } from "@aleria/ws/src/chat/get";
import { nanoid } from "nanoid";
import { Server } from "socket.io";
import { getRequest } from "../../chat/getRequest";
import { wsLogger } from "../../logger";

type Props = {
  io: Server;
  request: {
    id?: string;
    agentId: string;
    message: string;
    role: string;
    userId?: string;
    withActions?: boolean;
    model: "aleria" | "deepseek";
  };
};

export async function sendMessage({ io, request }: Props) {
  const {
    agentId,
    message,
    userId,
    role = "user",
    withActions,
    model,
  } = request;

  const logger = wsLogger({ id: userId! });

  const incomingMessageId = request.id || nanoid();

  const emit = (eventName: string, payload?: any) => {
    io.to(`agent-${agentId}`).emit(eventName, payload);
  };

  const messages = await getMessages(agentId);

  if (!request.id) {
    await add({
      id: incomingMessageId,
      agentId,
      userId,
      role,
      content: message,
    });
  } else {
    await update(request.id, {
      content: message,
      id: request.id,
      agentId,
      role,
    });
  }

  emit("message:new");

  const body = await getRequest({
    agentId,
    messages,
    message: { role, content: message },
    withActions,
  });

  const responseMessageId = nanoid();

  const content = await getChat({
    body,
    userId,
    model,
    cbs: {
      onStart: async () => {
        await add({
          id: responseMessageId,
          agentId,
          role: "assistant",
          content: "",
        });

        emit("message:stream-started", { agentId, id: responseMessageId });
      },

      onToken: (token, acc) => {
        const responseRole = extractRole(acc);

        emit("message:stream-chunk", {
          id: responseMessageId,
          agentId,
          token,
          role: responseRole,
        });
      },
    },
  });

  logger.debug("content: ", { content });

  if (content) {
    try {
      const responseRole = extractRole(content, true);

      const responseMessage = {
        id: responseMessageId,
        content,
        agentId,
        role: responseRole,
      };

      const res = await update(responseMessageId, responseMessage);

      logger.debug("response message", { res });

      emit("message:stream-finish", responseMessage);
    } catch (e) {
      logger.error("onFinish error: ", { e });
    }

    const calls = extractActionCalls(content, userId);

    if (!calls?.length) {
      logger.debug("no actions requested, finishing");
      return;
    }

    logger.debug("detected action calls, executing", { calls });

    for (const { name, params } of calls) {
      const actionMessageId = nanoid();

      emit("message:stream-started", { id: actionMessageId });

      const actionMessage = {
        id: actionMessageId,
        content: JSON.stringify({
          params,
        }),
        agentId,
        role: name,
      };

      await add(actionMessage);
      emit("message:new");

      logger.debug(`requested action ${name} with params`, params);

      const result = await (actions as any)[name]?.action(params);
      logger.debug("executed action", { name, params, result });

      sendMessage({
        io,
        request: {
          model,
          id: actionMessageId,
          agentId,
          role: name,
          message: JSON.stringify({
            params,
            result,
          }),
          withActions: false,
        },
      });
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

function extractRole(acc: string, isFinal?: boolean) {
  const isRequest = acc.startsWith("<multiple") || acc.includes("<function");

  if (isRequest && isFinal) return "action_request_fulfilled";
  if (isRequest) return "action_request";
  return "assistant";
}
