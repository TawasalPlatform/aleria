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
    user_id: string;
  }) => {
    const logger = wsLogger({ id: userId });
    logger.debug("action fulfilled with result: ", payload);

    const {
      agentId,
      result,
      params,
      actionMessageId,
      model,
      name,
      requestId,
      user_id,
    } = payload;

    try {
      await sendMessage({
        io,
        request: {
          model,
          id: actionMessageId,
          agentId,
          userId: user_id,
          role: name,
          message: JSON.stringify({
            params,
            result,
            requestId,
          }),
          withActions: false,
        },
      });
    } catch (e) {
      logger.error("error occured sending action result", payload);
    }
  };
