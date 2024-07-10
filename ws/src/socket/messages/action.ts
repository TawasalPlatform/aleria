import { type Model } from "@aleria/db";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";
import { sendMessage } from "./send";

export const onAction =
  (io: Server) =>
  async (payload: {
    agentId: string | null;
    result: string;
    params: any;
    actionMessageId: string;
    model: Model;
    name: string;
    requestId: string;
    userId: string;
  }) => {

    const {
      agentId,
      result,
      params,
      actionMessageId,
      model,
      name,
      requestId,
      userId,
    } = payload;

    const logger = wsLogger({ id: userId });
    logger.debug("action fulfilled with result: ", payload);
    console.debug("action fulfilled with result: ", payload)

    try {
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
    } catch (e) {
      logger.error("error occured sending action result", payload);
    }
  };
