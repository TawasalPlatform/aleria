import { db, docs, messages } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import workerpool from "workerpool";
import z from "zod";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

// TO-DO USE ONE FUNCTION FROM LIB
export async function generateCompletionWorker(
  messages: { role: string; content: string | null }[],
  temperature: number = 0.1,
  maxTokens: number = 4000,
) {
  try {
    const res = await fetch(`${process.env.API_URL}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: messages.map((message) => ({
          content: message.content,
          role: ["user", "assistant", "system"].includes(message.role)
            ? message.role
            : "tool",
        })),
        max_tokens: maxTokens,
        temperature,
        stream: false,
        model: "aleria",
      }),
    });

    const json = await res.json();

    return json.choices[0].message.content as string;
  } catch (err) {
    console.log("error generating completion: ", err);
  }
}

const systemPromptByExt = {
  ".xlsx":
    "you are a summarizer of raw xls tables data provided in json format. be extensive and detailed. OUTPUT STRICTLY IN ENGLISH.",
  ".xls":
    "you are a summarizer of raw xls tables data. be extensive and detailed. OUTPUT STRICTLY IN ENGLISH.",
  ".ppt":
    "you are a summarizer of raw power point presentations data. be extensive and detailed. summarize all slides OUTPUT STRICTLY IN ENGLISH.",
  ".pptx":
    "you are a summarizer of raw power point presentations data. be extensive and detailed. summarize all slides OUTPUT STRICTLY IN ENGLISH.",
  ".ppsx":
    "you are a summarizer of raw power point presentations data. be extensive and detailed. summarize all slides OUTPUT STRICTLY IN ENGLISH.",
  ".docx":
    "you are a summarizer of raw docx data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH",
  ".doc":
    "you are a summarizer of raw docx files data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH.",
  ".pdf":
    "you are a summarizer of raw pdf files data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH.",
  ".msg":
    "you are summarizer of emails. be extensive and detailed. if emails attached inside and it is chain, please make summary of each email and overall analyze of chain. Expected format: Date: \nSummary: summary of recepients, subject, body, and main points\n Previous messages: (same format)\n OUTPUT STRICTLY IN ENGLISH.",
  chunk:
    "SUMMARIZE THIS CONTENT VERY BRIEFLY, ONLY FEW WORDS. OUTPUT STRICTLY IN ENGLISH.",
  default:
    "please analyze provided text. be extensive and detailed. summarize everything. OUTPUT STRICTLY IN ENGLISH.",
};

const parseable = [
  ".msg",
  ".xlsx",
  ".xls",
  ".pptx",
  ".pdf",
  ".csv",
  ".txt",
  ".json",
  ".html",
  "folder",
  ".docx",
  ".doc",
  "chunk",
];

export const summarizeJob = client.defineJob({
  id: "llm-summarize",
  name: "Summarize by LLM",
  version: "3.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      id: z.string(),
      content: z.string(),
      ext: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { id, content, ext } = payload;

    if (!parseable.includes(ext))
      throw Error("we can process only " + parseable.join(", "));

    // @ts-ignore
    const systemPrompt = systemPromptByExt[ext] || systemPromptByExt.default;

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: content },
    ];

    await io.logger.debug("messages", messages);

    return await io.runTask(
      `summary`,
      async () => {
        const summary = await pool.exec(generateCompletionWorker, [messages]);
        console.log(pool.stats());

        await io.runTask(`update db`, async () => {
          const result = await db
            .update(docs)
            .set({
              summary,
            })
            .where(eq(docs.id, id))
            .returning({ id: docs.id, summary: docs.summary });

          return result;
        });

        return summary;
      },
      {
        retry: {
          limit: 3,
          factor: 1.8,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
          randomize: false,
        },
      },
    );
  },
});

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

export const summarizeAudioTrascript = client.defineJob({
  id: "summarize-audio-transcript",
  name: "summarize audio transcript",
  version: "0.1.0",
  trigger: invokeTrigger({
    schema: z.object({
      transcript: z.string(),
      chatId: z.string(),
      userId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { transcript, userId, chatId } = payload;

    const historyMessages = [
      { role: "system", content: summarizeAudioTranscriptSystemPrompt },
      { role: "user", content: transcript },
    ];

    const summary = await io.runTask(`updating chunks summaries`, async () => {
      const summary = await generateCompletionWorker(historyMessages);

      await io.logger.debug(`summary for content: ${transcript}: ${summary}`);

      return summary;
    });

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
        event: "audio_summarized",
        chatId: chatId,
        payload: { chatId },
      },
      "chat",
    );
  },
});
