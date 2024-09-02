import { SocketClient } from "@/index";
import { ChatKind, chats, db, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  chatId?: string | null;
  chatKind?: ChatKind | null;
  forwardTo: string | undefined;
  messageIds: string[];
};

const getForwardLink = (id?: string | null, kind?: ChatKind | null) => {
  if (!id) {
    return "/feed";
  }
  if (kind === "workspace") {
    return `/workspaces/${id}`;
  }
  if (kind === "meeting") {
    return `/calendar/${id}`;
  }
  if (kind === "notes") {
    return `/chats/${id}`;
  }
  return `/${kind}/${id}`;
};

export const onForwardMessages =
  (user: User, ulogger: Logger, socket: SocketClient) =>
  async (payload: Payload) => {
    ulogger.debug("on message forward", payload);

    try {
      const { messageIds, forwardTo, chatId, chatKind } = payload;
      if (forwardTo) {
        const forwarded = await db.query.messages.findMany({
          where: inArray(messages.id, messageIds),
        });

        const targetChat = await db.query.chats.findFirst({
          where: eq(chats.id, forwardTo),
        });
        const targetLink = getForwardLink(targetChat?.id, targetChat?.kind);
        const originLink = getForwardLink(chatId, chatKind);

        if (forwardTo === "feed") {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              ...message,
              id: nanoid(),
              chatId: null,
              userId: user.id,
              forwarded_from: originLink,
            });
          });
        } else {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              ...message,
              id: nanoid(),
              chatId: forwardTo,
              userId: user.id,
              forwarded_from: originLink,
            });
          });
        }

        if (chatId) {
          await sendEvent(
            {
              event: "messages_forwarded",
              payload: { forwardTo: targetLink, chatId },
            },
            "chat",
          );
        } else {
          await sendEvent(
            {
              event: "messages_forwarded",
              payload: { forwardTo: targetLink, userId: user.id },
            },
            "user",
          );
        }
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
