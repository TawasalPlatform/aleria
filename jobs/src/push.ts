import { chats, db, pushTokens, usersToChats } from "@aleria/db";
import { sendPush } from "@aleria/jobs/src/lib/apns";
import { client } from "@aleria/jobs/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

export const sendPushToDevice = client.defineJob({
  id: "sendPushToDevice",
  name: "Send push notification to specific device",
  version: "0.0.4",
  trigger: invokeTrigger({
    schema: z.object({
      deviceToken: z.string(),
      message: z.string(),
      payload: z.object({}).optional(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const result = await sendPush(
      payload.deviceToken,
      undefined,
      payload.message,
      payload.payload,
    );

    await io.logger.debug("apns result", { result });
  },
});

export const sendPushToUser = client.defineJob({
  id: "send-push-to-user",
  name: "Send push notification to all devices of specific user",
  version: "0.0.7",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      message: z.string(),
      payload: z.object({}).optional(),
    }),
  }),
  run: async (payload, io) => {
    const tokens = await io.runTask(
      `looking for user tokens userId = ${payload.userId}`,
      async () =>
        (
          await db.query.pushTokens.findMany({
            where: eq(pushTokens.userId, payload.userId),
          })
        ).map((pt) => pt.token),
    );
    await io.runTask(
      `sending push to ${tokens.length} tokens`,
      async () =>
        await sendPush(tokens, undefined, payload.message, payload.payload),
    );
  },
});

export const sendPushToChat = client.defineJob({
  id: "send-push-to-chat",
  name: "Send push notification to all devices of all users in the chat",
  version: "0.0.9",
  trigger: invokeTrigger({
    schema: z.object({
      chatId: z.string(),
      exceptUserId: z.string().nullable().optional(),
      message: z.string(),
      payload: z.object({}).optional(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);
    const chat = await io.runTask(`getting chat ${payload.chatId}`, () =>
      db.query.chats.findFirst({
        where: eq(chats.id, payload.chatId),
      }),
    );

    if (!chat) {
      throw new Error(`chat ${payload.chatId} not found`);
    }

    const participantsIds = await io.runTask(
      `looking for users in chatId = ${payload.chatId}`,
      async () =>
        (
          await db.query.usersToChats.findMany({
            where: eq(usersToChats.chatId, payload.chatId),
          })
        ).map((p) => p.userId),
    );

    const ownerId = chat.userId;

    const recepientsIds = [...participantsIds, ownerId]
      .filter((id) => id !== payload.exceptUserId)
      .filter((id) => !!id) as string[];

    io.logger.info("recepients", {
      recepientsIds,
      exceptUserId: payload.exceptUserId,
    });

    const tokens = await io.runTask(
      `looking for tokens ${payload.chatId}`,
      async () =>
        (
          await db.query.pushTokens.findMany({
            where: inArray(pushTokens.userId, recepientsIds),
          })
        ).map((pt) => pt.token),
    );

    await io.runTask(
      `sending push to ${tokens.length} tokens`,
      async () =>
        await sendPush(tokens, chat.name, payload.message, payload.payload),
    );
  },
});
