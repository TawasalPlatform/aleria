import {
  chats,
  db,
  generateCompletion,
  getChatMessages,
  getUserById,
  sendCompletionReport,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { z } from "zod";

export const createChatName = client.defineJob({
  id: "create-chat-name",
  name: "create chat name",
  version: "1.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      chatId: z.string(),
      content: z.string().optional(),
    }),
  }),
  onFailure: async (run) => {
    const { chatId } = run.invocation.payload;
    const messages = await getChatMessages(chatId);
    const message = messages[0];
    const user = await getUserById(message?.userId);
    const error = run.error.message;

    await sendCompletionReport({
      message: `create chat name failed: ${error}`,
      user,
      chatId,
      origin: "create chat name job",
    });
  },
  run: async (payload, io) => {
    const { chatId, content } = payload;
    const messages = await getChatMessages(chatId);
    const message = messages[0];
    const { userId } = message;
    const user = await getUserById(message?.userId);

    const historyMessages = [
      {
        role: "system",
        content: `You are a highly skilled assistant who specializes in creating concise and clear titles for notes. Your task is to generate a title based on the user message. The title should be succinct, capturing the essence of the message in a clear and engaging manner. DO NOT USE QUOTES AROUND YOUR ANSWER, DO NOT USE "" AT ALL.

        Guidelines:
        1. Focus on creating a title that is clear and to the point.
        2. Maintain the main elements of the message provided.
        3. Ensure the title is engaging and professional.
        4. Output WITHOUT quotes, DO NOT USE ""
        5. Maximum 10 words
        6. PROVIDE ONLY READY TO USE TITLE
        7. DON'T ANSWER TO TEXT, IT IS NOT HELPFUL AND YOU WILL BE FIRED
        8. IF USER GIVE YOU CODE DO NOT REWRITE IT, CREATE TITLE BASED ON USER REQUEST OR DESCRIBE CODE AS TITLE AT MAXIMUM 10 WORDS

        # Input Example:
        "plan trip to korea for 5 people"

        # Expected Output:
        Trip to Korea for Group of 5

        # Input Example:
        "Find the answer that best matches the stem pair in the analogy.

        SEDATIVE :: DROWSINESS
        epidemic : contagiousness
        vaccine : virus
        laxative : drug
        anesthetic : numbness
        therapy : psychosis"

        # Expected Output:
        Analyzing Analogical Relationships`,
      },
      {
        role: "user",
        content: content || message?.content!,
      },
    ];

    await io.logger.debug("history", historyMessages);

    const name = await io.runTask(
      `generating note title`,
      async () =>
        await generateCompletion({
          messages: historyMessages,
          temperature: 0.1,
          max_tokens: 1000,
        }),
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    await io.runTask(`update chat name`, async () => {
      await db.transaction(async (tx) => {
        await tx.update(chats).set({ name }).where(eq(chats.id, chatId));
      });
    });

    await sendEvent(
      {
        event: "chat_name_updated",
        chatId,
        payload: { userId: userId!, chatId, name },
      },
      "chat",
    );
  },
});
