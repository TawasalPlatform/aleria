import {
  db,
  generateCompletion,
  getChat,
  getUserById,
  getWorkflow,
  messages,
  sendCompletionReport,
  workflows,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { invokeTrigger } from "@trigger.dev/sdk";
import { differenceInSeconds } from "date-fns";
import { eq } from "drizzle-orm";
import { z } from "zod";

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;
  return content.replace(pattern, "");
}

const getSummarizeSystemPrompt = (
  prompt: string,
) => `Answer to initial user query: ${prompt}

- Respond in Markdown format, presenting key points in a clear and visually appealing manner
- Be as elaborate as possible - use all info you have to describe your answer
- Always include tables and other structured data if you have it in history
- DO NOT STATE STEPS YOU ARE COMPLETED, ONLY TELL ABOUT RESULT
- First line must start with header in tag #
`;

const getTldrSystemPrompt = (
  summary: string,
) => `Create a summary for the following workflow result: ${summary}

- Summarize the result in 2-3 sentences
- Only focus on the most important and actionable points
- Avoid introductions, explanations, or unnecessary details
- Present the summary as a single paragraph
`;

export const completeWorkflow = client.defineJob({
  id: "complete-workflow",
  name: "summarize and complete workflow",
  version: "0.0.1",
  trigger: invokeTrigger({
    schema: z.object({
      chatId: z.string(),
      userId: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { chatId, userId } = run.invocation.payload;
    const error = run.error.message;
    const user = await getUserById(userId);

    await sendCompletionReport({
      message: `workflow_completed action failed: ${error}`,
      user,
      chatId,
      origin: "workflow_completed action",
    });

    return {
      error: `error while completing workflow: ${error.message}`,
      instructions: "",
    };
  },
  run: async (payload, io) => {
    const { chatId } = payload;

    const wsMessages = await db.query.messages.findMany({
      where: eq(messages.chatId, chatId),
    });
    const workflow = await getWorkflow(chatId);
    const workflowChat = await getChat(chatId);
    const lastMessages = wsMessages.slice(-10);

    const summary = await io.runTask(
      "generate summary of workflow",
      async () => {
        return await generateCompletion({
          messages: [
            ...lastMessages.map(({ content }) => ({
              content: content || "",
              role: "user",
            })),
            {
              role: "system",
              content: getSummarizeSystemPrompt(workflow?.prompt || ""),
            },
          ],
          temperature: 0.1,
          max_tokens: 16000,
        });
      },
      {
        name: "generate summary of workflow",
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    const tldr = await io.runTask(
      "generate tldr of workflow",
      async () => {
        return await generateCompletion({
          messages: [
            {
              role: "system",
              content: getTldrSystemPrompt(
                getContentWithoutFunctionCall(summary),
              ),
            },
          ],
          temperature: 0.1,
          max_tokens: 4000,
        });
      },
      {
        name: "generate tldr of workflow",
        retry: {
          limit: 3,
          minTimeoutInMs: 1 * 60 * 1000,
          maxTimeoutInMs: 5 * 60 * 1000,
        },
      },
    );

    const [updatedWs] = await io.runTask("update workflow in db", async () => {
      return await db
        .update(workflows)
        .set({
          status: "completed",
          result: getContentWithoutFunctionCall(summary),
          tldr: getContentWithoutFunctionCall(tldr),
          executeEnd: new Date(Date.now()),
        })
        .where(eq(workflows.id, chatId))
        .returning();
    });

    const result = {
      message: "workflow completed successfully",
      name: updatedWs?.name,
      summary: getContentWithoutFunctionCall(summary),
      tldr: getContentWithoutFunctionCall(tldr),
      chatId: workflow?.id,
      plan: workflow?.steps,
      elapsedSeconds: differenceInSeconds(
        updatedWs.executeEnd,
        updatedWs.executeStart,
      ),
    };

    await sendEvent({
      event: "workflow_completed",
      payload: { ...result, userId: workflowChat?.userId },
    });
  },
});
