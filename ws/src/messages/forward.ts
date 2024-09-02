import { SocketClient } from "@/index";
import { chats, db, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  forwardTo: string | undefined;
  messageIds: string[];
};

export const onForwardMessages =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.debug("on message forward", payload);

    try {
      const { messageIds, forwardTo, chatId } = payload;
      if (forwardTo) {
        const forwarded = await db.query.messages.findMany({
          where: inArray(messages.id, messageIds),
        });

        const targetChat = await db.query.chats.findFirst({
          where: eq(chats.id, forwardTo),
        });

        const getForwardTarget = () => {
          if (!targetChat) {
            return "/feed";
          }
          if (targetChat?.kind === "workspace") {
            return `/workspaces/${targetChat.id}`;
          }
          if (targetChat?.kind === "meeting") {
            return `/calendar/${targetChat.id}`;
          }
          if (targetChat?.kind === "notes") {
            return `/chats/${targetChat.id}`;
          }
          return `/${targetChat.kind}/${targetChat.id}`;
        };

        if (forwardTo === "feed") {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              ...message,
              id: nanoid(),
              chatId: null,
              userId: user.id,
              forwarded_from: chatId,
            });
          });
        } else {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              ...message,
              id: nanoid(),
              chatId: forwardTo,
              userId: user.id,
              forwarded_from: chatId,
            });
          });
        }

        if (chatId) {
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
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
