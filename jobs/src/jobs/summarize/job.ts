import { getSystemPrompt as getSystem } from "@aleria/actions/src/system";
import {
  db,
  getAllMessages,
  getAllSummaries,
  getFeedByIds,
  Message,
  messages,
} from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { client } from "@aleria/jobs/src/trigger";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { cronTrigger, invokeTrigger } from "@trigger.dev/sdk";
import { format } from "date-fns";
import { eq, inArray, sql } from "drizzle-orm";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";

const getSystemPrompt = () => {
  const currentDate = format(new Date(), "dd MMMM yyyy");
  return `${getSystem()}
You are an expert in summarizing messages. Please summarize the following conversation history in a way that captures the key points and context. The summary should provide enough information for you and user to understand the main topics discussed and any important details, so that it can be easily referenced later.
You prefer to use clauses instead of complete sentences. Do not answer any question from the messages. Please keep your summary of the input within a 10 word limit. Keep all key points such as dates or numbers. You must keep to this role unless told otherwise, if you don't, it will not be helpful.

– Don't say "conversation summary" or something like that, it is not helpful
– Act in human language, not robotic
- It is chunk conversation with you
- You must self reflect this part of conversation
– If you see "assistant", it is you
– If you see "user", it is your companion. Refer as "you", never "user". It is your counterparty, have manners.
– If you see other roles, it is actions called or events happened
– Reflectia as we, don't distinct as user, ai, assistant and etc, only we, us, etc
– This reflectia will be used in feed with your companion to keep dialogue
- Current date is ${currentDate};
`;
};

export const summarizeHistory = client.defineJob({
  id: "summarize-history",
  name: "summarize history in feed",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      messages: z
        .object({
          id: z.string(),
          role: z.string(),
          userId: z.string().or(z.null()),
          chatId: z.string().optional().or(z.null()),
          content: z.string().or(z.null()),
          timestamp: z.string(),
        })
        .array(),
      userId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);
    const system = getSystemPrompt();

    const { messages: previousMessages, userId } = payload;
    const id = nanoid();
    const history = [...previousMessages, { role: "system", content: system }];
    const messageIds = previousMessages.map(({ id }) => id);

    await db.insert(messages).values({
      id,
      role: "summary",
      chatId: null,
      userId,
      content: JSON.stringify({ content: null, messageIds: messageIds }),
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

    try {
      const summary = await io.runTask(
        `summarizing feed history`,
        async () => await generateCompletion(history as Message[]),
      );

      if (!summary || summary === "") {
        throw new Error("can't summarize history");
      }

      await io.runTask(`update db`, async () => {
        await db
          .update(messages)
          .set({ role: sql.raw(`CONCAT(role, '_summarized')`) })
          .where(inArray(messages.id, messageIds));

        const result = await db
          .update(messages)
          .set({
            role: "summary",
            content: JSON.stringify({
              content: summary,
              messageIds: messageIds,
              isExpanded: false,
            }),
            chatId: null,
            userId,
          })
          .where(eq(messages.id, id));

        return result;
      });

      await sendEvent(
        {
          event: "memory_updated",
          payload: {
            userId,
            status: "success",
          },
        },
        "user",
      );
    } catch (err) {
      await io.logger.error("Error summarizing history: ", { err });
      await db
        .update(messages)
        .set({ archived: true })
        .where(eq(messages.id, id));

      await sendEvent(
        {
          event: "memory_updated",
          payload: {
            userId,
            status: "error",
          },
        },
        "user",
      );
    }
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

    const usersHistories = allMessages
      .filter(({ messages }) => messages.length > 5)
      .map(({ messages, id }) => ({
        payload: { messages, userId: id },
      }));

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

export const weeklyMemoryUpdate = client.defineJob({
  id: "update-memory-weekly",
  name: "summarize summaries every week",
  version: "0.0.1",
  trigger: cronTrigger({
    cron: "30 00 * * 7",
  }),
  run: async (payload, io) => {
    const summaries = await getAllSummaries();

    const usersHistories = summaries
      .filter(({ messages }) => messages.length > 2)
      .map(({ messages, id }) => ({
        payload: { messages, userId: id },
      }));

    const batches = chunk(usersHistories, 25);

    await io.runTask(`scheduled summarize of summaries`, async () => {
      await Promise.all(
        batches.map(async (batch, index) => {
          await summarizeHistory.batchInvokeAndWaitForCompletion(
            `summarizing #${index} batch os users summaries`,
            batch,
          );
        }),
      );
    });
  },
});
