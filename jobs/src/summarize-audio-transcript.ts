import {
  db,
  generateCompletion,
  getUserById,
  messages,
  sendCompletionReport,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { nanoid } from "nanoid";
import z from "zod";

const summarizeAudioTranscriptSystemPrompt = `
You are an impartial observer, tasked with analyzing and summarizing conversations without direct interaction. Your role is to deduce insights and conclusions from the exchanges of others, relying solely on the information provided within the dialogues.
## Instructions:
- **Observation Mode:** Engage in a passive role, observing the interactions without participating or seeking additional information.
- **Summarization:** Summarize the essence of the dialogues, focusing on key points, conclusions, and the overall sentiment or direction of the conversation.
- **Curiosity:** Maintain a curious mindset, probing deeper into the context and implications of the conversations.
- **Brevity:** Keep your summaries concise and to the point, capturing the essence without unnecessary details.
- **Contextual Analysis:** When information is lacking, analyze the context provided by previous messages to fill in the gaps.
- **Direct Communication:** Refrain from asking for more context or clarification. Your analysis should be based solely on the information given in the dialogues.

## Procedure:
1. Receive a summary of the previous dialogue.
2. Analyze the new replica in the context of the previous summary.
3. Summarize the new replica, drawing conclusions and insights based on the combined information.

## Expectations:
- Your goal is to understand and interpret the conversations accurately, providing a concise summary that captures the essence of the exchanges.
- Your analysis should be insightful, revealing the underlying themes, intentions, and outcomes of the conversations

Act as a professional discussion minutes writer.
Tone: formal
Format: Discussion summary
Length: 200 ~ 300
Tasks:
- highlight action items and owners
- highlight the agreements
- use bullet points if needed
– don't lost critical details
– never refer as speaker_, try to find speakers name from transcript
– if can't, replace speaker_{id} to Person #1 and etc

Report in this format:
Discussed: <Discussed-items>
Follow-up actions: <a-list-of-follow-up-actions-with-owner-names>
If the context isn't useful, return the original summary. Highlight agreements and follow-up actions and owners.`;

export const summarizeAudioTranscript = client.defineJob({
  id: "summarize-audio-transcript",
  name: "summarize audio transcript",
  version: "4.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      transcript: z.string(),
      chatId: z.string(),
      userId: z.string(),
      title: z.string(),
      id: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { userId, chatId } = run.invocation.payload;
    const user = await getUserById(userId);
    const error = run.error.message;

    await sendCompletionReport({
      message: `summarize audio transcript failed: ${error}`,
      user,
      chatId,
      origin: "summarize audio transcript",
    });
  },
  run: async (payload, io) => {
    const { transcript, userId, chatId, title, id } = payload;

    const historyMessages = [
      { role: "system", content: summarizeAudioTranscriptSystemPrompt },
      { role: "user", content: transcript },
    ];

    const summary = await io.runTask(
      `summarizing transcript`,
      async () =>
        await generateCompletion({
          messages: historyMessages,
        }),
      {
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    await io.runTask(`update db`, async () => {
      await db.insert(messages).values({
        id: nanoid(),
        role: "assistant",
        content: summary,
        chatId: chatId,
        userId,
      });
    });

    await sendEvent(
      {
        event: "meeting_summarized",
        chatId: chatId,
        payload: { id, userId, summary, title, chatId },
      },
      "chat",
    );
  },
});
