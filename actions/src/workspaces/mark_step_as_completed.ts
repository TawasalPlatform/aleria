import { createAction } from "@aleria/actions/src/utils/create";
import { db, getWorkspace, messages, steps, workspaces } from "@aleria/db";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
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

export const mark_step_as_completed = createAction<Params, unknown>({
  name: "mark_step_as_completed",
  prompt: `Call this action when fully completed step in workspace`,

  schema: {
    id: "id of the step",
  },

  action: async function (payload) {
    const { userId, params } = payload;

    const realHumanBeanId = params.id || params.step_id || params.stepId;

    if (realHumanBeanId) {
      const [step] = await db
        .update(steps)
        .set({ completed: true })
        .where(eq(steps.id, realHumanBeanId))
        .returning();

      const workspace = await getWorkspace(step.workspaceId);

      if (workspace?.steps.every(({ completed }) => completed)) {
        const wsMessages = await db.query.messages.findMany({
          where: eq(messages.chatId, step.workspaceId),
        });

        const wsResult = await generateCompletion(
          [
            ...wsMessages.map(({ content }) => ({
              content: content || "",
              role: "user",
            })),
            {
              role: "system",
              content: getSummarizeSystemPrompt(workspace.prompt!),
            },
          ],
          0.1,
          1000,
        );

        await db
          .update(workspaces)
          .set({ status: "completed", result: wsResult })
          .where(eq(workspaces.id, step.workspaceId));
      }

      return workspace?.steps.map(({ completed, id, name }) => ({
        completed,
        id,
        name,
      }));
    }
  },
});
