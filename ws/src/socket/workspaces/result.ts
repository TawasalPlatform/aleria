import { db, messages, workspaces, type Message, type Step } from "@aleria/db";
import { desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { Server } from "socket.io";
import { get as getChat } from "../../chat/get";
import { resSysPrompt } from "../../lib/prompts";
import { wsLogger } from "../../logger";

export const onResult =
  (userId: string, io: Server) => async (payload: { workspaceId: string }) => {
    const { workspaceId } = payload;

    const logger = wsLogger({ id: userId });
    logger.log("on plan prompt", payload);

    const emit = (eventName: string, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, workspaceId),
    });

    const stepMessages = [{ role: "system", content: resSysPrompt }];

    if (workspace?.plan) {
      for (const step of workspace?.plan.steps as Step[]) {
        if (step.agentId) {
          const [lastAgentMessage] = await db
            .selectDistinctOn([messages.agentId])
            .from(messages)
            .where(eq(messages.agentId, step.agentId))
            .orderBy(messages.agentId, desc(messages.timestamp));

          stepMessages.push({
            role: "system",
            content: lastAgentMessage?.content || "",
          });
        }
      }
    }
    stepMessages.push({ role: "user", content: workspace?.prompt! });

    // await add({
    //   id: nanoid(),
    //   agentId: null,
    //   role: "workspace-plan",
    //   content: `Workspace ${workspaceId} plan created`,
    //   userId,
    // });

    const responseMessageId = nanoid();

    await getChat({
      body: { messages: stepMessages as Message[], stream: true },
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
        onFinish: (acc) => {
          emit("workspace_result_stream-finish", {
            workspaceId,
          });
        },
      },
    });
  };
