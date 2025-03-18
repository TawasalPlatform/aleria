import { getChat, getUserById, getWorkflow } from "@aleria/db";
import { createAction } from "@aleria/ws/src/actions/utils/create";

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

export const workflow_completed = createAction<Params, Result>({
  name: "workflow_completed",
  prompt: `When you are sure that result of workflow is achieved - call this action`,

  schema: {},
  plans: ["pro", "enterprise", "ultimate"],

  action: async function (payload) {
    const { chatId } = payload;

    if (!chatId) {
      return {
        error: "chat ID is required",
        instructions: "try again with valid chat ID",
      };
    }

    const workflow = await getWorkflow(chatId);
    const workflowChat = await getChat(chatId);
    const user = await getUserById(workflowChat?.userId);

    if (!workflow || !workflowChat) {
      return {
        error: "workflow or chat not found",
        instructions: "try again with valid chat ID",
      };
    }

    // in case of running workflow_completed multiple times
    if (workflow.status === "completed") {
      return {
        error: "workflow already completed",
        instructions: "stop executing actions",
      };
    }

    await fetch(`${process.env.NEXT_PUBLIC_JOBS_API_URL}/complete-workflow`, {
      method: "POST",
      body: JSON.stringify({
        chatId,
        userId: user?.id,
      }),
      headers: {
        Accept: "application/json",
      },
    });

    return {
      error: "",
      instructions:
        "workflow is completed, NO MORE WORK SHOULD BE DONE! <important>do not use any function calls</important>",
    };
  },
});
