import { db, messages, workspaces, workspacesToAgents } from "@aleria/db";
import { count, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { Server } from "socket.io";
import { get as getChat } from "../../chat/get";
import { resSysPrompt, stepSysPrompt } from "../../lib/prompts";
import { wsLogger } from "../../logger";
import { sendMessage } from "../messages/send";

export const onExecute =
  (userId: string, io: Server) =>
  async (payload: { workspaceId: string; agentId: string }) => {
    const logger = wsLogger({ id: userId });

    const emit = (eventName: string, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    const { workspaceId, agentId } = payload;

    const stepAgents = await db.query.workspacesToAgents.findMany({
      where: eq(workspacesToAgents.workspaceId, workspaceId),
    });

    stepAgents.forEach(({ agentId }) =>
      io.in(`user-${userId}`).socketsJoin(`agent-${agentId}`),
    );

    const [workspace] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, workspaceId));

    const { plan } = workspace;

    if (workspace.status !== "executing") {
      await db
        .update(workspaces)
        .set({ status: "executing", plan })
        .where(eq(workspaces.id, workspaceId));
    }

    if (plan) {
      const { steps } = plan;
      const curStepIndex = steps.findIndex((step) => step.agentId === agentId);

      if (agentId) {
        const [{ count: agentMessageCount }] = await db
          .select({ count: count() })
          .from(messages)
          .where(eq(messages.agentId, agentId));

        if (agentMessageCount < 1) {
          const { details, name } = steps[curStepIndex];

          const payload = {
            agentId,
            withActions: true,
            userId,
          };

          sendMessage({
            io,
            request: {
              ...payload,
              role: "system",
              content: `
                PREVIOUS INSTRUCTIONS ARE JUST CAPABILITES YOU HAVE, FOCUS ON TASK BELOW
                This is the context of the plan you are currently executing: ${JSON.stringify(plan, null, 2)}.
          
                The current step you are on is: ${name}: ${details}
          
                **Important Instructions:**
                - You are NOT ALLOWED to proceed to the next step.
                - Your objective is SOLELY to resolve the current step.
                - Do not inquire about proceeding after achieving your objective; simply state when you have completed it.
                - If the step requires some input from the user, ASK FOR IT INSTEAD OF CALLING ANY TOOLS; JUST ASK THE QUESTION.`,
            },
          });

          steps[curStepIndex].isStarted = true;

          await db
            .update(workspaces)
            .set({ plan })
            .where(eq(workspaces.id, workspaceId));

          emit("workspace_updated", { workspaceId });
        } else {
          const payload = {
            agentId,
            withActions: false,
            userId,
          };

          await sendMessage({
            io,
            request: {
              ...payload,
              role: "system",
              content: stepSysPrompt,
            },
          });

          const [lastAgentMessage] = await db
            .selectDistinctOn([messages.agentId])
            .from(messages)
            .where(eq(messages.agentId, agentId))
            .orderBy(messages.agentId, desc(messages.timestamp));

          if (lastAgentMessage.content) {
            steps[curStepIndex].result = lastAgentMessage.content;

            await db
              .update(workspaces)
              .set({ plan })
              .where(eq(workspaces.id, workspaceId));

            emit("workspace_updated", { workspaceId });
          }
        }
      }

      const allStepsHaveResults = plan.steps.every((step) => !!step.result);
      if (allStepsHaveResults) {
        const messages = [
          { role: "system", content: resSysPrompt },
          { role: "user", content: JSON.stringify(plan) },
        ];

        const responseMessageId = nanoid();

        await getChat({
          body: { messages, stream: true },
          userId,
          model: "aleria",
          cbs: {
            onToken: (token, acc) => {
              emit("workspace_result_stream-chunk", {
                id: responseMessageId,
                token,
                workspaceId,
                role: "assistant",
              });
            },
            onFinish: async (acc) => {
              emit("workspace_result_stream-finish", {
                workspaceId,
              });
              plan.result = acc;
              await db
                .update(workspaces)
                .set({ plan, status: "completed" })
                .where(eq(workspaces.id, workspaceId));

              emit("workspace_updated", { workspaceId });
            },
          },
        });
      }
    }
  };
