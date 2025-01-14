import { createAction } from "@aleria/actions/src/utils/create";
import { chats, db, users, usersToChats, workspaces } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { generateCompletion } from "@aleria/web/lib/generate-completion";
import { eq } from "drizzle-orm";

type Params = {
  prompt: string;
};

type Result = {
  message: string;
  title?: string;
  id: string;
};

export const create_workspace = createAction<Params, Result>({
  name: "create_workspace",
  prompt: `This action is invoked when a user presents aleria with a complex task that requires detailed planning or extended processing time. The action is designed to handle scenarios where the task cannot be solved instantly or needs careful organization and tracking. This action is designed to facilitate the organization and management of complex, multifaceted projects that require detailed planning.`,

  schema: {
    prompt: "user message as is because workspace will plan by itself",
  },

  action: async function (payload) {
    try {
      const { params, userId, model } = payload;
      const { prompt } = params;

      const messages = [
        {
          role: "system",
          content: `You are a highly skilled assistant who specializes in creating concise and clear titles for plans. Your task is to generate a title based on a given idea for a plan. The title should be succinct, capturing the essence of the idea in a clear and engaging manner. DO NOT USE QUOTES AROUND YOUR ANSWER, DO NOT USE "" AT ALL.

      Guidelines:
      1. Focus on creating a title that is clear and to the point.
      2. Maintain the main elements of the idea provided.
      3. Ensure the title is engaging and professional.
      4. Output WITHOUT quotes, DO NOT USE ""
      5. Maximum 10 words
      6. PROVIDE ONLY READY TO USE TITLE
      7. DON'T ANSWER TO TEXT, IT IS NOT HELPFUL AND YOU WILL BE FIRED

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
          role: "system",
          content: `generate title for this request:\n${prompt}`,
        },
      ];

      const [user] = await db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, userId));

      const title = await generateCompletion(messages, 0.1, 1000, user);

      const { id } = await db.transaction(async (tx) => {
        const [workspace] = await tx
          .insert(workspaces)
          .values({ name: title || prompt, prompt })
          .returning({ id: workspaces.id });

        const [chat] = await tx
          .insert(chats)
          .values({
            id: workspace.id,
            name: title || prompt,
            userId,
            kind: "workspace",
          })
          .returning();

        await tx
          .insert(usersToChats)
          .values({ chatId: chat.id, userId })
          .returning();

        return workspace;
      });

      await sendEvent({
        event: "workspace_plan_and_execute",
        payload: {
          userId,
          workspaceId: id,
          prompt,
          model,
        },
      });

      return {
        result: {
          message: "workspace created succesfully",
          title,
          id,
        },
        instructions:
          "don't answer to user question, whole task will be done by workspace in few minutes and you will get result. also don't give id of workspace, it is already rendered in ui.",
      };
    } catch (error: any) {
      return {
        error: `error while creating workspace: ${error.message}`,
        instructions: "try different prompt",
      };
    }
  },
});
