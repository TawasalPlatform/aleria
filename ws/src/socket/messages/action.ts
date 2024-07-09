import { type Model } from "@aleria/db";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";
import { sendMessage } from "./send";

export const onAction =
  (userId: string, io: Server) =>
  async (payload: {
    agentId: string | null;
    result: string;
    params: any;
    actionMessageId: string;
    model: Model;
    name: string;
    requestId: string;
  }) => {
    const logger = wsLogger({ id: userId });
    logger.debug("action fulfilled with result: ", payload);

    const { agentId, result, params, actionMessageId, model, name, requestId } =
      payload;
    await sendMessage({
      io,
      request: {
        model,
        id: actionMessageId,
        agentId,
        userId,
        role: name,
        message: JSON.stringify({
          params,
          result,
          requestId,
        }),
        withActions: false,
      },
    });
    try {
    } catch (e) {
      logger.error("error occured sending action result", payload);
    }
  };
