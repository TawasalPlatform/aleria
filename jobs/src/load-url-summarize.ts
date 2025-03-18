import {
  db,
  generateCompletion,
  getUserById,
  Message,
  messages,
  sendCompletionReport,
} from "@aleria/db";
import { safeParseJson } from "@aleria/jobs/src/lib/utils";
import { client } from "@aleria/jobs/src/trigger";
import { getSystemPrompt as getSystem } from "@aleria/ws/src/actions/system";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import z from "zod";

const system = `${getSystem()}
You are an expert in summarizing large content. Please summarize the following content loaded from url.
Please keep your summary of the input within a 20 word limit. Keep all key points such as dates or numbers. The summary must include the most relevant information from loaded content.
– Act in human language, not robotic
- You must self reflect this part of conversation
- This summary of content will be reused by you in future`;

export const summarizeLoadUrl = client.defineJob({
  id: "summarize-load-url",
  name: "summarize content from url",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      messageId: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { messageId } = run.invocation.payload;
    const message = await db.query.messages.findFirst({
      where: eq(messages.id, messageId),
    });
    const user = await getUserById(message?.userId);
    const error = run.error.message;

    await sendCompletionReport({
      message: `summarize load url failed: ${error}`,
      user,
      chatId: message?.chatId,
      origin: "summarize load url",
    });
  },
  run: async (payload, io) => {
    const { messageId } = payload;

    const message = await db.query.messages.findFirst({
      where: eq(messages.id, messageId),
    });

    const parsedMessage = safeParseJson(message?.content || "");

    if (!parsedMessage.result.error) {
      const history = [message, { role: "system", content: system }];

      const summary = await io.runTask(
        `summarizing load_url content`,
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

      if (!summary || summary === "") {
        throw new Error("Couldn't summarize load url");
      }

      const summarizedResult = {
        title: parsedMessage?.result?.title,
        content: summary,
      };

      const updatedMessage = {
        params: parsedMessage.params,
        result: summarizedResult,
        requestId: parsedMessage.requestId,
      };

      await io.logger.debug("updated message: ", {
        content: JSON.stringify(updatedMessage),
      });

      await io.runTask(`update db`, async () => {
        return await db
          .update(messages)
          .set({ content: JSON.stringify(updatedMessage) })
          .where(eq(messages.id, messageId));
      });
    }
  },
});
