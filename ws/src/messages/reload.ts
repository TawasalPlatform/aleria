import { ChatKind, replaceHistory, type Model } from "@aleria/db";
import { getMessages, sendMessage } from "@aleria/ws/src/chats/send";
import { SocketClient } from "@aleria/ws/src/index";
import { nanoid } from "nanoid";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  messageId?: string | null | undefined;
  teamId?: string | undefined;
  model: Model;
  chatKind?: ChatKind | null;
};

export const onMessageReload =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.debug("on message reload", payload);

    try {
      const { chatId, messageId, model, teamId, chatKind } = payload;
      const messages = await getMessages(chatId, user.id, teamId);

      if (messages) {
        const targetMessage = messages?.findIndex((m) => m.id === messageId);
        const sliceToTarget = messages?.slice(0, targetMessage);

        const lastUserMessageIndex = sliceToTarget?.findLastIndex(
          (m) => m.role === "user",
        );

        await replaceHistory(
          chatId,
          teamId,
          messages?.slice(0, lastUserMessageIndex),
          user.id,
        );

        sendMessage({
          chatId,
          content: messages[lastUserMessageIndex]?.content || "",
          teamId,
          role: "user",
          // withActions: model !== "deepseek",
          withActions: true,
          model,
          user,
          id: messages[lastUserMessageIndex]?.id || nanoid(),
          socket,
          chatKind,
        });
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
