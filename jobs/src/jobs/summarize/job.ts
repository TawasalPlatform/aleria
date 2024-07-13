import { client } from "@/trigger";
import { aleria } from "@aleria/actions/prompts/system";
import {
  db,
  getAllMessages,
  getFeedByIds,
  Message,
  messages,
} from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { cronTrigger, invokeTrigger } from "@trigger.dev/sdk";
import { inArray, sql } from "drizzle-orm";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";

const system = `${aleria}

Please summarize the following conversation history in a way that captures the key points and context. The summary should provide enough information for you and user to understand the main topics discussed and any important details, so that it can be easily referenced later.
- Be brief, 140 symbols maximum!!!
- Be more open-minded describing conversation
- It is chunk conversation with you
- Never refer user as user, always use “you”, because user is literally your counterparty and it is rude to name his as user
- You must self reflect this part of conversation
– If you see "assistant", it is you
– If you see "user", it is your companion
– If you see other roles, it is actions called or events happened
– Your reflectia must be from your own perspective, "I remembered..." and something like that
– This reflectia will be used in feed with your companion to keep dialogue`;

export const summarizeHistory = client.defineJob({
  id: "summarize-history",
  name: "summarize history",
  version: "0.0.2",
  trigger: invokeTrigger({
    schema: z.object({
      messages: z
        .object({
          id: z.string(),
          role: z.string(),
          userId: z.string().or(z.null()),
          agentId: z.string().optional().or(z.null()),
          content: z.string().or(z.null()),
          timestamp: z.string(),
        })
        .array(),
      userId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { messages: previousMessages, userId } = payload;
    const id = nanoid();

    const history = [...previousMessages, { role: "system", content: system }];

    const summary = await io.runTask(
      `summarizing feed history`,
      async () => await generateCompletion(history as Message[]),
    );

    if(summary === "") {
      return {err: "Couldn't summarize history"}
    }

    const messageIds = previousMessages.map(({ id }) => id);

    await io.runTask(`update db`, async () => {
      await db
        .update(messages)
        .set({ role: sql.raw(`CONCAT(role, '_summarized')`) })
        .where(inArray(messages.id, messageIds));

      await db.insert(messages).values({
        id,
        role: "summary",
        content: JSON.stringify({
          content: summary,
          messageIds: messageIds,
          isExpanded: false,
        }),
        userId,
      });
    });

    await sendEvent(
      {
        event: "memory_updated",
        payload: {
          userId,
        },
      },
      "user",
    );
  },
});

export const updateMemoryJob = client.defineJob({
  id: "update-memory-manually",
  name: "update memory from feed manually",
  version: "0.1.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      messageIds: z.string().array(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { userId, messageIds } = payload;

    try {
      const messages = (await getFeedByIds(userId, messageIds)) || [];

      await summarizeHistory.invoke(
        `manually summarizing selected messages for user ${userId}`,
        { userId, messages },
      );
    } catch (err) {
      await io.logger.debug("error getting feed history: ", { err });
    }
  },
});

export const scheduledMemoryUpdate = client.defineJob({
  id: "update-memory-scheduled",
  name: "update memory from feed scheduled",
  version: "0.0.2",
  trigger: cronTrigger({
    cron: "00 00 * * 1-7",
  }),
  run: async (payload, io) => {
    const allMessages = await getAllMessages();

    await io.logger.debug("all messages: ", { allMessages });

    const usersHistories = allMessages
      .filter(({ messages }) => messages.length > 5)
      .map(({ messages, id }) => ({
        payload: { messages, userId: id },
      }));

    await io.logger.debug("users histories: ", { usersHistories });
    const batches = chunk(usersHistories, 25);

    await io.runTask(`scheduled summarize of histories`, async () => {
      await Promise.all(
        batches.map(async (batch, index) => {
          await summarizeHistory.batchInvokeAndWaitForCompletion(
            `summarizing #${index} batch os users histories`,
            batch,
          );
        }),
      );
    });
  },
});
