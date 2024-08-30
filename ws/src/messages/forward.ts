import { SocketClient } from "@/index";
import { ChatKind, chats, db, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq, inArray } from "drizzle-orm";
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
    ulogger.debug("on message forward", payload);

    try {
      const { ids, forwardTo, chatKind, chatId } = payload;
      const forwarded = await db.query.messages.findMany({
        where: inArray(messages.id, ids),
      });

      const targetChat = await db.query.chats.findFirst({
        where: eq(chats.id, forwardTo),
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

      const getForwardTarget = () => {
        if (!targetChat) {
          return "/feed";
        }
        if (targetChat?.kind === "notes") {
          return `/chats/${targetChat.id}`;
        }
        return `/${targetChat.kind}/${targetChat.id}`;
      };

      if (chatKind && chatId) {
        await sendEvent(
          {
            event: "messages_forwarded",
            payload: { forwardTo: getForwardTarget(), chatId },
          },
          "chat",
        );
      } else {
        await sendEvent(
          {
            event: "messages_forwarded",
            payload: { forwardTo: getForwardTarget(), userId: user.id },
          },
          "user",
        );
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
