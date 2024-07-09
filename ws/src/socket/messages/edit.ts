import {
  getFeed,
  get as getMessages,
  replaceHistory,
  type Message,
  type Model,
} from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/socket/messages/send";
import { flatten } from "lodash";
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
        ? await getMessages(agentId)
        : await getFeed(userId);

      const flattened = flatten(messages?.map(({ messages }) => messages));

      const oldMessageIndex = flattened?.findIndex((m) => m.id === messageId);
      const newMessages = flattened?.slice(0, oldMessageIndex);

      await replaceHistory(agentId, newMessages as Message[], userId);

      await sendMessage({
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
