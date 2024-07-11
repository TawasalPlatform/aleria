import {
  getAgentMessages,
  getFeed,
  replaceHistory,
  type Model,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onMessageReload =
  (userId: string, io: Server) =>
  async (payload: {
    agentId: string | null;
    messageId: string;
    model: Model;
  }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on message reload", { payload });

    try {
      const { agentId, messageId, model } = payload;
      const messages = agentId
        ? await getAgentMessages(agentId)
        : await getFeed(userId);

      if (messages) {
        const lastUserMessageIndex = messages.findLastIndex(
          (m) => m.role === "user",
        );

        const newMessages = messages.slice(0, lastUserMessageIndex);

        await replaceHistory(agentId, newMessages, userId);

        sendMessage({
          io,
          request: {
            agentId,
            message: messages[lastUserMessageIndex].content || "",
            userId,
            role: messages[lastUserMessageIndex].role,
            withActions: model === "aleria",
            model,
          },
        });
      }
    } catch (e) {
      logger.error("on message reload error", { e });
    }
  };
