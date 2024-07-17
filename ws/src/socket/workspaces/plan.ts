import {
  agents,
  db,
  docsToAgents,
  docsToWorkspaces,
  getWsDocs,
  usersToAgents,
  workspaces,
  workspacesToAgents,
  type Plan,
} from "@aleria/db";

import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { Server } from "socket.io";
import { get as getChat } from "../../chat/get";
import { plansSystemPrompt } from "../../lib/prompts";
import { wsLogger } from "../../logger";

export const onPlan =
  (userId: string, io: Server) =>
  async (payload: { workspaceId: string; prompt: string }) => {
    const { workspaceId, prompt } = payload;

    const logger = wsLogger({ id: userId });
    logger.log("on plan prompt", payload);

    io.in(`user-${userId}`).socketsJoin(`workspace-${workspaceId}`);

    const emit = (eventName: string, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    const sources = (
      await db.query.docsToWorkspaces.findMany({
        where: eq(docsToWorkspaces.workspaceId, workspaceId),
        with: { doc: true },
      })
    ).map(({ doc }) => doc);

    const messages = [
      { role: "system", content: plansSystemPrompt(sources) },
      { role: "user", content: prompt },
    ];

    const responseMessageId = nanoid();

    await getChat({
      body: { messages, stream: true },
      userId,
      model: "aleria",
      cbs: {
        onToken: (token, acc) => {
          emit("workspace_plan_stream-chunk", {
            id: responseMessageId,
            token,
            workspaceId,
            role: "assistant",
          });
        },
        onFinish: async (acc) => {
          emit("workspace_plan_stream-finish", {
            workspaceId,
            acc,
          });
        },
      },
    });
  };

export const onPlanSave =
  (userId: string, io: Server) =>
  async (payload: { workspaceId: string; plan: Plan }) => {
    const { workspaceId, plan } = payload;

    const logger = wsLogger({ id: userId });
    logger.log("on plan save", payload);

    const emit = (eventName: string, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    await db.transaction(async (tx) => {
      if (plan) {
        const createdAgents = await tx
          .insert(agents)
          .values(plan.steps.map(({ name }) => ({ name, user: userId })))
          .returning({ id: agents.id });

        const ids = createdAgents.map(({ id }) => id);

        createdAgents.forEach(({ id }) =>
          io.in(`user-${userId}`).socketsJoin(`agent-${id}`),
        );

        const workspace = {
          plan: {
            ...plan,
            steps: plan.steps.map((step, i) => ({
              ...step,
              agentId: createdAgents[i].id,
              isFinished: false,
            })),
          },
        };

        await tx
          .update(workspaces)
          .set(workspace)
          .where(eq(workspaces.id, workspaceId));

        const docs = await getWsDocs(workspaceId);

        if (docs.length > 0) {
          await tx
            .insert(docsToAgents)
            .values(
              createdAgents.flatMap(({ id }) =>
                docs.map((doc) => ({ agentId: id, docId: doc.id })),
              ),
            );
        }

        await tx
          .insert(workspacesToAgents)
          .values(
            createdAgents.map(({ id }) => ({ workspaceId, agentId: id })),
          );

        await tx
          .insert(usersToAgents)
          .values(createdAgents.map(({ id }) => ({ userId, agentId: id })));

        emit("workspace_plan_saved", {
          workspaceId,
          agentIds: ids,
        });
      }
    });
  };
