import { SocketClient } from "@/index";
import { chats, db, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { type Logger } from "../logger";
import type { User } from "../socket";

type Payload = {
  forwardTo: string | undefined;
  messageIds: string[];
  chatId?: string | null;
};

const kindToRoute = {
  meeting: "calendar",
  workspace: "workspaces",
  dataroom: "dataroom",
  notes: "notes",
  books: "books",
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

        if (forwardTo === "feed") {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              id: nanoid(),
              role: message?.role,
              content: message?.content,
              chatId: null,
              userId: user.id,
              forwardedFromChatId: chatId || "feed",
            });
          });
        } else {
          forwarded.map(async (message) => {
            await db.insert(messages).values({
              id: nanoid(),
              role: message?.role,
              content: message?.content,
              chatId: forwardTo,
              userId: user.id,
              forwardedFromChatId: chatId || "feed",
            });
          });
        }

        const targetLink =
          targetChat &&
          targetChat.kind &&
          `/${kindToRoute[targetChat.kind]}/${targetChat?.id}`;

        if (chatId) {
          await sendEvent(
            {
              event: "messages_forwarded",
              payload: {
                forwardTo: forwardTo === "feed" ? "/feed" : targetLink || "",
                chatId,
              },
            },
            "chat",
          );
        } else {
          await sendEvent(
            {
              event: "messages_forwarded",
              payload: {
                forwardTo: forwardTo === "feed" ? "/feed" : targetLink || "",
                userId: user.id,
              },
            },
            "user",
          );
        }
      }
    } catch (e) {
      ulogger.error("on message reload error", { e });
    }
  };
