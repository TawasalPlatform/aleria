import {
  getAgentMessages,
  getFeed,
  replaceHistory,
  type Message,
  type Model,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onMessageEdited =
  (userId: string, io: Server) =>
  async (payload: {
    agentId: string | null;
    messageId: string;
    content: string;
    model: Model;
  }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on message edit", { payload });

    try {
      const { agentId, content, messageId, model } = payload;
      const messages = agentId
        ? await getAgentMessages(agentId)
        : await getFeed(userId);

      const oldMessageIndex = messages?.findIndex(
        (message) => message.id === messageId,
      );
      const newMessages = messages?.slice(0, oldMessageIndex);

      await replaceHistory(agentId, newMessages as Message[], userId);

      await sendMessage({
        io,
        request: {
          agentId,
          content: content,
          userId,
          role: "user",
          withActions: model === "aleria",
          model,
          id: messageId,
        },
      });
    } catch (e) {
      logger.error("on message edit error", { e });
    }
  };
