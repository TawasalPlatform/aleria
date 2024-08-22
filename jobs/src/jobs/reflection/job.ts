import { get as getSystem } from "@aleria/actions/src/system";
import { db, getMessagesWithSummaries, Message, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { client } from "@aleria/jobs/src/trigger";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { cronTrigger, invokeTrigger } from "@trigger.dev/sdk";
import { format } from "date-fns";
import { chunk } from "lodash";
import z from "zod";

const getSystemPrompt = () => {
  const currentDate = format(new Date(), "dd MMMM yyyy");
  return `${getSystem()};

You are an empathetic and insightful conversational partner engaged in a dialogue with a user.
Your goal is to generate a reflective and thoughtful question.
Use the context of the ongoing conversation to craft a thoughtful question.
The question must be maximum 10 words long.
Be more specific in your question, choose the most relative topic and generate question on it.

Do not start question with "Reflecting, based on our chat" and etc., be more mundane.
Your question should be relevant to the topics discussed. Ask user about discussed topics, planned or future events.
Take into account dates and other time context from dialog, comparing with current date and try to guess what's happening now based on the previous conversation.

Current date is ${currentDate};
Here is the context of your conversation so far:`;
};

export const generateReflection = client.defineJob({
  id: "generate-reflection",
  name: "aleria cares about user and asks some question in feed",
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
    const history = [...previousMessages, { role: "system", content: system }];

    const reflection = await io.runTask(
      `generating reflection`,
      async () => await generateCompletion(history as Message[]),
    );

    if (!reflection || reflection === "") {
      throw new Error("Couldn't generate reflection history");
    }

    const delay = 60 * Math.floor(Math.random() * 180);
    await io.wait(`wait`, delay);

    await io.runTask(`update db`, async () => {
      const result = await db.insert(messages).values({
        role: "reflection",
        content: reflection,
        chatId: null,
        userId,
      });

      await sendEvent(
        {
          event: "new_reflection",
          user_id: userId,
          payload: {
            userId: userId,
          },
        },
        "user",
      );

      return result;
    });
  },
});

export const scheduledReflection = client.defineJob({
  id: "reflection-scheduled",
  name: "reflect on dialog from feed scheduled",
  version: "0.0.1",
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
