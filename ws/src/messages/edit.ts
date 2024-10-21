import { ChatKind, replaceHistory, type Message, type Model } from "@aleria/db";
import { getMessages, sendMessage } from "@aleria/ws/src/chats/send";
import { SocketClient } from "@aleria/ws/src/index";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  messageId?: string | null;
  content: string;
  teamId?: string | undefined;
  model: Model;
  chatKind?: ChatKind | null;
};

export const onMessageEdited =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.log("on message edit", payload);

    try {
      const { chatId, content, messageId, model, teamId, chatKind } = payload;
      const messages = await getMessages(chatId, user.id, teamId);

      const oldMessageIndex = messages?.findIndex(
        (message) => message.id === messageId,
      );
      const newMessages = messages?.slice(0, oldMessageIndex);

      await replaceHistory(chatId, teamId, newMessages as Message[], user.id);

      await sendMessage({
        chatId,
        content: content,
        user,
        teamId,
        role: "user",
        // withActions: model !== "deepseek",
        withActions: true,
        model,
        id: messageId,
        socket,
        chatKind,
      });
    } catch (e) {
      ulogger.error("on message edit error", { e });
    }
  };
