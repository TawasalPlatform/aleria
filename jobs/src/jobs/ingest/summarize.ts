import { client } from "@/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { nanoid } from "nanoid";
import z from "zod";

import { db, docs, docsToAgents, messages } from "@aleria/db";
import { and, eq } from "drizzle-orm";

export async function generateCompletion(
  messages: any[],
  temperature: number = 0.1,
  maxTokens: number = 4000,
) {
  const res = await fetch("https://api.aleria.cloud/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages,
      max_tokens: maxTokens,
      temperature,
      stream: false,
    }),
  });

  const json = await res.json();

  console.log("JSONSUMMARIZE", json);

  return json.message;
}

const systemPromptByExt = {
  ".msg":
    "you are summarizer of emails. be extensive and detailed. if emails attached inside and it is chain, please make summary of each email and overall analyze of chain. Expected format: Date: \nSummary: summary of recepients, subject, body, and main points\n Previous messages: (same format)\n OUTPUT STRICTLY IN ENGLISH.",
  ".xls":
    "you are a summarizer of raw xls tables data. be extensive and detailed. OUTPUT STRICTLY IN ENGLISH.",
  ".xlsx":
    "you are a summarizer of raw xls tables data provided in json format. be extensive and detailed. OUTPUT STRICTLY IN ENGLISH.",
  ".pptx":
    "you are a summarizer of raw power point presentations data. be extensive and detailed. summarize all slides OUTPUT STRICTLY IN ENGLISH.",
  ".pdf":
    "you are a summarizer of raw pdf files data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH.",
  folder:
    "you are a summarizer of info from folder. be extensive and detailed. summarize all pages OUTPUT STRICTLy IN ENGLISH",
  docx: "you are a summarizer of raw docx data. be extensive and detailed. summarize all pages OUTPUT STRICTLY IN ENGLISH",
  chunk:
    "SUMMARIZE THIS CONTENT VERY BRIEFLY, ONLY FEW WORDS. OUTPUT STRICTLY IN ENGLISH.",
  default:
    "please analyze provided chunk of text. be extensive and detailed. summarize everything. OUTPUT STRICTLY IN ENGLISH.",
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
  "chunk",
];

export const summarizeJob = client.defineJob({
  id: "llm-summarize",
  name: "Summarize by LLM",
  version: "0.0.13",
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
        const summary = await generateCompletion(messages);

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
          minTimeoutInMs: 500,
          maxTimeoutInMs: 30_000,
          randomize: false,
        },
      },
    );
  },
});

export const summarizeFolders = client.defineJob({
  id: "summarize-folders",
  name: "Summarize folders content",
  version: "0.0.3",
  trigger: invokeTrigger({
    schema: z.object({
      agentId: z.string(),
    }),
  }),
  run: async (payload, io) => {
    const { agentId } = payload;
    const folders = await db
      .select({
        docs,
      })
      .from(docsToAgents)
      .innerJoin(docs, eq(docsToAgents.docId, docs.id))
      .where(and(eq(docsToAgents.agentId, agentId), eq(docs.kind, "folder")));

    const foldersWithDepth = folders.map(({ docs: folder }) => ({
      ...folder,
      depth: folder.filePath.split("/").length, // Используйте '\\' для Windows
    }));

    const groupedByDepth = foldersWithDepth.reduce((acc: any, folder) => {
      acc[folder.depth] = acc[folder.depth] || [];
      acc[folder.depth].push(folder);
      return acc;
    }, {});

    const depths = Object.keys(groupedByDepth)
      .map(Number)
      .sort((a, b) => b - a);

    for (const depth of depths) {
      for (const folder of groupedByDepth[depth]) {
        const childs = await db.query.docs.findMany({
          where: eq(docs.parentDocId, folder.id),
        });
        const childSummaries = childs.map((child) => child.summary);
        await io.logger.debug(
          `starting folder ${folder.id}, ${folder.description} summarization: `,
          childSummaries,
        );

        await summarizeJob.invokeAndWaitForCompletion("summarize" + folder.id, {
          id: folder.id,
          ext: "folder",
          content: childSummaries.join("\n"),
        });
      }
    }
  },
});

export const summarizeContent = client.defineJob({
  id: "summarize-from-stream",
  name: "Summarize chunk from stream",
  version: "0.0.2",
  trigger: invokeTrigger({
    schema: z.object({
      agentId: z.string(),
      content: z.string(),
    }),
  }),
  run: async (payload, io) => {
    await io.logger.debug("payload", payload);

    const { agentId, content } = payload;
    const chunk_id = nanoid();

    const history = await io.runTask(`getting context messages`, async () => {
      const previous = await db.query.messages.findMany({
        where: eq(messages.agentId, agentId),
      });
      return previous.slice(-1).map((msg) => {
        return {
          role: "user",
          content: msg.content,
        };
      });
    });

    const systemPrompt =
      "You're just an observer, no one is communicating with you directly, you just have to draw conclusions from other people's conversations. You'll be given summarization of the previous dialog and new replica. be curious, but brief. If you lack information pay attention to context, previous messages. DO NOT ASK TO PROVIDE MORE CONTEXT, YOU HAVE WHAT YOU HAVE";

    const historyMessages = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: content },
    ];

    await io.logger.debug("messages", historyMessages);

    return await io.runTask(`updating chunks summaries`, async () => {
      const summary = await generateCompletion(historyMessages);

      await io.logger.debug(`summary for chunk: ${chunk_id}: ${summary}`);

      await io.runTask(`update db`, async () => {
        await db.insert(messages).values({
          id: chunk_id,
          role: "assistant",
          content: summary,
          agentId: agentId,
        });
      });

      return summary;
    });
  },
});
