import { createAction } from "@aleria/actions/src/utils/create";
import { db, getChat, getWorkspace, messages, workspaces } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { differenceInSeconds } from "date-fns";
import { eq } from "drizzle-orm";

const getSummarizeSystemPrompt = (
  prompt: string,
) => `Answer to initial user query: ${prompt}

- Respond in Markdown format, presenting key points in a clear and visually appealing manner
- Be as elaborate as possible - use all info you have to describe your answer
- Always include tables and other structured data if you have it in history
- DO NOT STATE STEPS YOU ARE COMPLETED, ONLY TELL ABOUT RESULT
- First line must start with header in tag #
`;

type Params = {
  stepId?: string;
  step_id?: string;
  id: string;
};

export const workspace_completed = createAction<Params, unknown>({
  name: "workspace_completed",
  prompt: `When you are sure that result of workspace is achieved - call this action`,

  schema: {},

  action: async function (payload) {
    const { chatId } = payload;

    if (chatId) {
      const workspace = await getWorkspace(chatId);
      const workspaceChat = await getChat(chatId);

      const wsMessages = await db.query.messages.findMany({
        where: eq(messages.chatId, chatId),
      });

      const result = await generateCompletion(
        [
          ...wsMessages.map(({ content }) => ({
            content: content || "",
            role: "user",
          })),
          {
            role: "system",
            content: getSummarizeSystemPrompt(workspace?.prompt || ""),
          },
        ],
        0.1,
      );

      const [updatedWs] = await db
        .update(workspaces)
        .set({
          status: "completed",
          result,
          executeEnd: new Date(Date.now()),
        })
        .where(eq(workspaces.id, chatId))
        .returning();

      await sendEvent(
        {
          event: "workspace_completed",
          payload: {
            prompt: workspace?.prompt,
            title: workspace?.name,
            userId: workspaceChat?.userId,
            chatId: workspace?.id,
            result,
            plan: workspace?.steps,
            elapsedSeconds: differenceInSeconds(
              updatedWs.executeEnd,
              updatedWs.executeStart,
            ),
          },
        },
        "user",
      );

      return {
        message: "workspace completed succesfully",
        instructions:
          "workspace is completed, NO MORE WORK SHOULD BE DONE! <important>do not use any function calls</important>",
        name: updatedWs.name,
        elapsedSeconds: differenceInSeconds(
          updatedWs.executeEnd,
          updatedWs.executeStart,
        ),
      };
    }
  },
});
