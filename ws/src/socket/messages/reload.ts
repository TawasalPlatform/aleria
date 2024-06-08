import { get as getMessages, replaceHistory } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { Server } from "socket.io";
import { wsLogger } from "../../logger";

export const onMessageReload =
  (userId: string, io: Server) =>
  async (payload: {
    agentId: string;
    messageId: string;
    model: "aleria" | "deepseek";
  }) => {
    const logger = wsLogger({ id: userId });
    logger.log("on message reload", { payload });

    try {
      const { agentId, messageId, model } = payload;
      const messages = await getMessages(agentId);
      const oldMessageIndex = messages.findIndex((m) => m.id === messageId);

      let offset = 1;

      if (messages[oldMessageIndex - offset].role !== "user") {
        offset = 3;
      }

      const content = messages[oldMessageIndex - offset].content;

      console.log("IAMCONTENT", content, offset);
      const newMessages = messages.slice(0, oldMessageIndex - offset);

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
      logger.error("on message reload error", { e });
    }
  };
