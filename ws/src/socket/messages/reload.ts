import {
  getFeed,
  get as getMessages,
  replaceHistory,
  type Model,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { flatten } from "lodash";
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
        ? await getMessages(agentId)
        : await getFeed(userId);

      const flattened = flatten(messages.map(({ messages }) => messages));

      if (messages) {
        const oldMessageIndex = flattened?.findIndex((m) => m.id === messageId);
        logger.debug("old message index: ", { oldMessageIndex });
        let offset = 1;

        if (flattened[oldMessageIndex - offset].role !== "user") {
          offset = 3;
        }

        const content = flattened[oldMessageIndex - offset].content;
        const newMessages = flattened?.slice(0, oldMessageIndex - offset);

        await replaceHistory(agentId, newMessages, userId);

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
      }
    } catch (e) {
      logger.error("on message reload error", { e });
    }
  };
