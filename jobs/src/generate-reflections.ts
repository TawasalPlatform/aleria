import {
  db,
  generateCompletion,
  getMessagesWithSummaries,
  getUserById,
  Message,
  messages,
  sendCompletionReport,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { sendPushToUser } from "@aleria/jobs/src/push";
import { client } from "@aleria/jobs/src/trigger";
import {
  getCurrentDate,
  getSystemPrompt as getSystem,
} from "@aleria/ws/src/actions/system";
import { cronTrigger, invokeTrigger } from "@trigger.dev/sdk";
import { chunk } from "lodash";
import z from "zod";

const getSystemPrompt = () => {
  return `${getSystem()};

You are an empathetic and insightful conversational partner engaged in a dialogue with a user.
Your goal is to generate a reflective and thoughtful question.
Use the context of the ongoing conversation to craft a thoughtful question.
The question must be maximum 10 words long.
Be more specific in your question, choose the most relative topic and generate question on it.

Do not start question with "Reflecting, based on our chat" and etc., be more mundane.
Your question should be relevant to the topics discussed. Ask user about discussed topics, planned or future events.
Take into account dates and other time context from dialog, comparing with current date and try to guess what's happening now based on the previous conversation.

Current date is ${getCurrentDate()};
Here is the context of your conversation so far:`;
};

export const generateReflection = client.defineJob({
  id: "generate-reflection",
  name: "aleria cares about user and asks some question in feed",
  version: "4.0.0",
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
  onFailure: async (run) => {
    const { userId } = run.invocation.payload;
    const user = await getUserById(userId);
    const error = run.error.message;

    await sendCompletionReport({
      message: `generate reflection failed: ${error}`,
      user,
      origin: "generate reflection job",
    });
  },
  run: async (payload, io) => {
    const system = getSystemPrompt();

    const { messages: previousMessages, userId } = payload;
    const history = [...previousMessages, { role: "system", content: system }];

    const reflection = await io.runTask(
      `generating reflection`,
      async () =>
        await generateCompletion({
          messages: history as Message[],
          temperature: 0.1,
          max_tokens: 4000,
        }),
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    if (!reflection || reflection === "") {
      throw new Error("zero reflection even after 3 retries");
    }

    const delay = 60 * Math.floor(Math.random() * 180);
    await io.wait(`wait`, delay);

    await io.runTask(`update db`, async () => {
      return await db.insert(messages).values({
        role: "reflection",
        content: reflection,
        chatId: null,
        userId,
      });
    });

    await io.runTask(`send event`, async () => {
      await sendEvent({
        event: "new_reflection",
        userId,
        payload: { userId },
      });
    });

    await sendPushToUser.invokeAndWaitForCompletion("send push", {
      userId,
      message: reflection,
    });
  },
});

export const scheduledReflection = client.defineJob({
  id: "reflection-scheduled",
  name: "reflect on dialog from feed scheduled",
  version: "4.0.0",
  trigger: cronTrigger({
    cron: "0 */8 * * *",
  }),
  run: async (payload, io) => {
    const allMessages = await getMessagesWithSummaries();
    const usersHistories = allMessages
      .filter(
        ({ messages }) =>
          messages.length > 5 &&
          messages[messages.length - 1].role !== "reflection",
      )
      .map(({ messages, id }) => ({
        payload: { messages, userId: id },
      }));

    const batches = chunk(usersHistories, 25);

    await io.runTask(`scheduled reflection on histories`, async () => {
      await Promise.all(
        batches.map(async (batch, index) => {
          await generateReflection.batchInvokeAndWaitForCompletion(
            `reflecting on #${index} batch os users histories`,
            batch,
          );
        }),
      );
    });
  },
});
