import { SocketClient } from "@/index";
import { ChatKind, db, messages } from "@aleria/db";
import { inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  forwardTo: string;
  chatKind: ChatKind;
  ids: string[];
};

export const onForwardMessages =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.debug("on message reload", payload);

    try {
      const { ids, forwardTo, chatKind, chatId } = payload;
      const forwarded = await db.query.messages.findMany({
        where: inArray(messages.id, ids),
      });

      if (forwardTo === "feed") {
        forwarded.map(async (message) => {
          await db.insert(messages).values({
            ...message,
            id: nanoid(),
            chatId: null,
            userId: user.id,
          });
        });
      } else {
        forwarded.map(async (message) => {
          await db.insert(messages).values({
            ...message,
            id: nanoid(),
            chatId: forwardTo,
            userId: user.id,
          });
        });
      }

      if (chatKind && chatId) {
        socket.emit("revalidate", `/${chatKind}/${payload.chatId}`);
      } else {
        socket.emit("revalidate", `/feed`);
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
