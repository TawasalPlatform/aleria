import {
  chats,
  db,
  generateCompletion,
  getAllMessages,
  getAllSummaries,
  getMessagesByIds,
  getUserById,
  Message,
  messages,
  sendCompletionReport,
  tokenizeMessages,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { getSystemPrompt as getSystem } from "@aleria/ws/src/actions/system";
import { cronTrigger, invokeTrigger } from "@trigger.dev/sdk";
import { eq, inArray } from "drizzle-orm";
import { chunk } from "lodash";
import { nanoid } from "nanoid";
import z from "zod";
import { createChatName } from "./create-chat-name";

const MAX_TOKENS = 8000;

const getSystemPrompt = () => {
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
– This is summarize for future you, so better to do it in way that you will remember and recall later with all details
`;
};

export const summarizeHistory = client.defineJob({
  id: "summarize-history",
  name: "summarize messages",
  version: "4.0.1",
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
      chatId: z.string().nullable(),
    }),
  }),
  onFailure: async (run) => {
    const { userId, chatId } = run.invocation.payload;
    const user = await getUserById(userId);
    const error = run.error.message;

    await sendCompletionReport({
      message: `summarize history failed: ${error}`,
      user,
      chatId,
      origin: "summarize history",
    });
  },
  run: async (payload, io) => {
    const { messages: previousMessages, userId, chatId } = payload;

    const system = getSystemPrompt();

    await sendEvent({
      event: "memory_updated",
      payload: {
        userId,
      },
    });

    const { count, max_model_len } = await io.runTask(
      "get count and max_model_len of messages",
      async () => {
        return await tokenizeMessages({
          messages: [...previousMessages, { role: "system", content: system }],
        });
      },
    );

    const batches = await io.runTask("get messages batches", async () => {
      if (count <= max_model_len - MAX_TOKENS) {
        return [
          {
            messages: previousMessages,
            id: nanoid(),
            messageIds: previousMessages.map(({ id }) => id),
          },
        ];
      }

      const batchSize = Math.floor(
        (previousMessages.length * (max_model_len - MAX_TOKENS)) / (count * 2),
      );

      const chunks = chunk(previousMessages, batchSize);

      return chunks.map((messages) => ({
        messages,
        id: nanoid(),
        messageIds: messages.map(({ id }) => id),
      }));
    });

    await io.runTask("create placeholders", async () => {
      for (const batch of batches) {
        await db.insert(messages).values({
          id: batch.id,
          role: "summary",
          chatId,
          userId,
          content: JSON.stringify({
            content: null,
            messageIds: batch.messageIds,
          }),
        });
      }
    });

    const summaries = await io.runTask(
      `summarize chat history`,
      async () => {
        return await Promise.all(
          batches.map(async (batch) => {
            const summary = await generateCompletion({
              messages: [
                ...batch.messages,
                { role: "system", content: system },
              ] as Message[],
              temperature: 0.1,
              max_tokens: 4000,
            });

            return {
              id: batch.id,
              summary,
              messageIds: batch.messageIds,
            };
          }),
        );
      },
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    if (
      !summaries ||
      summaries.length === 0 ||
      summaries.some((s) => !s.summary)
    ) {
      throw new Error("empty summaries returned");
    }

    await io.runTask(`update db`, async () => {
      for (const { messageIds, summary, id } of summaries) {
        const [{ id: noteId }] = await io.runTask(
          `create new note`,
          async () => {
            return await db
              .insert(chats)
              .values({
                name: "summary",
                kind: "notes",
                userId,
              })
              .returning({ id: chats.id });
          },
        );

        await db
          .update(messages)
          .set({ chatId: noteId })
          .where(inArray(messages.id, messageIds));

        await db
          .update(messages)
          .set({
            role: "summary",
            content: JSON.stringify({
              content: summary,
              noteId,
              isExpanded: false,
            }),
            chatId,
            userId,
          })
          .where(eq(messages.id, id));

        await createChatName.invokeAndWaitForCompletion(
          `create chat name for ${id}`,
          {
            chatId: noteId!,
            content: summary,
          },
        );
      }
    });

    await sendEvent({
      event: "memory_updated",
      payload: {
        userId,
        status: "success",
      },
    });
  },
});

export const summarizeHistoryManually = client.defineJob({
  id: "summarize-history-manually",
  name: "summarize history of chat manually",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      chatId: z.string().nullable(),
      messageIds: z.string().array(),
    }),
  }),
  run: async (payload, io) => {
    const { userId, chatId, messageIds } = payload;
    const messages = (await getMessagesByIds(messageIds)) || [];

    await summarizeHistory.invoke(
      `manually summarizing selected messages for user ${userId}`,
      { userId, messages, chatId },
    );
  },
});

export const scheduledMemoryUpdate = client.defineJob({
  id: "update-memory-scheduled",
  name: "update memory from feed scheduled",
  version: "4.0.0",
  trigger: cronTrigger({
    cron: "00 00 * * 1-7",
  }),
  run: async (payload, io) => {
    const allMessages = await getAllMessages();

    const usersHistories = allMessages
      .filter(({ messages }) => messages.length > 5)
      .map(({ messages, id }) => ({
        payload: { messages, userId: id, chatId: null },
      }));

    const batches = chunk(usersHistories, 25);

    await io.runTask(`scheduled summarize of histories`, async () => {
      await Promise.all(
        batches.map(async (batch, index) => {
          await summarizeHistory.batchInvokeAndWaitForCompletion(
            `summarizing #${index} batch of feed histories`,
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
  version: "4.0.0",
  trigger: cronTrigger({
    cron: "30 00 * * 7",
  }),
  run: async (payload, io) => {
    const summaries = await getAllSummaries();

    const usersHistories = summaries
      .filter(({ messages }) => messages.length > 2)
      .map(({ messages, id }) => ({
        payload: { messages, userId: id, chatId: null },
      }));

    const batches = chunk(usersHistories, 25);

    await io.runTask(`scheduled summarize of summaries`, async () => {
      await Promise.all(
        batches.map(async (batch, index) => {
          await summarizeHistory.batchInvokeAndWaitForCompletion(
            `summarizing #${index} batch of feed summaries`,
            batch,
          );
        }),
      );
    });
  },
});
