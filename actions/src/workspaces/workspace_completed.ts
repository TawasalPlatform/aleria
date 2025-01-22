import { createAction } from "@aleria/actions/src/utils/create";
import {
  db,
  generateCompletion,
  getChat,
  getUserById,
  getWorkspace,
  messages,
  workspaces,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { differenceInSeconds } from "date-fns";
import { eq } from "drizzle-orm";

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
) => `Create a summary for the following workspace result: ${summary}

- Summarize the result in 2-3 sentences
- Only focus on the most important and actionable points
- Avoid introductions, explanations, or unnecessary details
- Present the summary as a single paragraph
`;

type Params = {
  stepId?: string;
  step_id?: string;
  id: string;
};

type Result = {
  name?: string;
  message: string;
  elapsedSeconds?: number;
};

export const workspace_completed = createAction<Params, Result>({
  name: "workspace_completed",
  prompt: `When you are sure that result of workspace is achieved - call this action`,

  schema: {},

  action: async function (payload) {
    try {
      const { chatId } = payload;

      if (!chatId) {
        return {
          error: "chat ID is required",
          instructions: "try again with valid chat ID",
        };
      }

      const workspace = await getWorkspace(chatId);
      const workspaceChat = await getChat(chatId);

      if (!workspace || !workspaceChat) {
        return {
          error: "workspace or chat not found",
          instructions: "try again with valid chat ID",
        };
      }

      const [{ status }] = await db
        .update(workspaces)
        .set({
          status: "completed",
        })
        .where(eq(workspaces.id, chatId))
        .returning();

      // in case of running workspace_completed multiple times
      if (workspace.status === "completed" && status === "completed") {
        return {
          error: "workspace already completed",
          instructions: "stop executing actions",
        };
      }

      const wsMessages = await db.query.messages.findMany({
        where: eq(messages.chatId, chatId),
      });

      const user = await getUserById(workspaceChat?.userId);
      const summary = await generateCompletion(
        {
          messages: [
            ...wsMessages.map(({ content }) => ({
              content: content || "",
              role: "user",
            })),
            {
              role: "system",
              content: getSummarizeSystemPrompt(workspace?.prompt || ""),
            },
          ],
          temperature: 0.1,
          max_tokens: 16000,
        },
        user,
        "generate workspace summary",
      );

      const tldr = await generateCompletion(
        {
          messages: [
            {
              role: "system",
              content: getTldrSystemPrompt(
                getContentWithoutFunctionCall(summary!),
              ),
            },
          ],
          temperature: 0.1,
          max_tokens: 4000,
        },
        user,
        "generate workspace tldr",
      );

      const [updatedWs] = await db
        .update(workspaces)
        .set({
          result: getContentWithoutFunctionCall(summary!),
          tldr: getContentWithoutFunctionCall(tldr!),
          executeEnd: new Date(Date.now()),
        })
        .where(eq(workspaces.id, chatId))
        .returning();

      const result = {
        message: "workspace completed succesfully",
        name: updatedWs.name,
        summary: getContentWithoutFunctionCall(summary!),
        tldr: getContentWithoutFunctionCall(tldr!),
        chatId: workspace?.id,
        plan: workspace?.steps,
        elapsedSeconds: differenceInSeconds(
          updatedWs.executeEnd,
          updatedWs.executeStart,
        ),
      };

      // sending to feed
      await sendEvent({
        event: "workspace_completed",
        payload: { ...result, userId: workspaceChat?.userId },
      });

      return {
        result,
        instructions:
          "workspace is completed, NO MORE WORK SHOULD BE DONE! <important>do not use any function calls</important>",
      };
    } catch (error: any) {
      return {
        error: `error while completing workspace: ${error.message}`,
        instructions: "",
      };
    }
  },
});
