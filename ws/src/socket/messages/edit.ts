import { get as getMessages, replaceHistory } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onMessageEdited =
  (userId: string, io: Server) =>
  async (payload: {
    agentId: string;
    messageId: string;
    content: string;
    model: "aleria" | "deepseek";
  }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on message edit", { payload });

    try {
      const { agentId, content, messageId, model } = payload;
      const messages = await getMessages(agentId);
      const oldMessageIndex = messages.findIndex((m) => m.id === messageId);
      const newMessages = messages.slice(0, oldMessageIndex);

      await replaceHistory(agentId, newMessages);

      sendMessage({
        io,
        request: {
          agentId,
          message: content,
          userId,
          role: "user",
          withActions: model === "aleria",
          model,
        },
      });
    } catch (e) {
      logger.error("on message edit error", { e });
    }
  };
