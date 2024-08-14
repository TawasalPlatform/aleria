import { client } from "@/trigger";
import { get as getSystem } from "@aleria/actions/src/system";
import {
  db,
  Message,
  messages,
} from "@aleria/db";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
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
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      messageId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { messageId } = payload;

    const message = await db.query.messages.findFirst({
        where: eq(messages.id, messageId)
    });

    const history = [message, { role: "system", content: system }];

    try {
      const summary = await io.runTask(
        `summarizing load_url content`,
        async () => await generateCompletion(history as Message[]),
      );

      if (!summary || summary === "") {
        throw new Error("Couldn't summarize load url");
      }

      const json = await JSON.parse(message?.content || "");
      const summarizedResult = {
          title: json?.result?.title,
          content: summary
      }

      const updatedMessage = {
        params: json.params,
        result: summarizedResult,
        requestId: json.requestId,
      }

      await io.logger.debug("updatedMessage: ", { content: JSON.stringify(updatedMessage) })

      await io.runTask(`update db`, async () => {
        return await db
          .update(messages)
          .set({ content: JSON.stringify(updatedMessage)})
          .where(eq(messages.id, messageId));
      });

    } catch (err) {
      await io.logger.error("Error summarizing load_url content: ", { err });
    }
  },
});
