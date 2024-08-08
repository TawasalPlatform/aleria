import {
  db,
  getChatDocs,
  steps as stepsSchema,
  workspaces,
  workspaceStrategies,
  type GeneratedStep,
  type ServerToClientEvents,
} from "@aleria/db";

import { getWorkspaceActionPrompt } from "@aleria/actions/src/workspaces";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { eq } from "drizzle-orm";
import { io } from "../";
import { type Logger } from "../logger";
import type { User } from "../socket";
import { getPlanSystemPrompt } from "./prompts";

type Payload = {
  workspaceId: string;
  prompt: string | null;
};

async function getStrategy(strategyId?: string | null) {
  if (strategyId) {
    return await db.query.workspaceStrategies.findFirst({
      where: eq(workspaceStrategies.id, strategyId),
    });
  }
}

export const onPlan =
  (user: User, ulogger: Logger) => async (payload: Payload) => {
    const { workspaceId, prompt } = payload;
    ulogger.log("on plan payload", payload);

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, workspaceId),
    });

    io.in(`user-${user.id}`).socketsJoin(`workspace-${workspaceId}`);

    const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    const sources = await getChatDocs(workspaceId);

    const messages = [
      {
        role: "system",
        content: getPlanSystemPrompt({
          docs: sources,
          strategy: await getStrategy(workspace?.strategyId),
        }),
      },
      {
        role: "system",
        content: await getWorkspaceActionPrompt(workspaceId),
      },
      { role: "user", content: prompt },
    ];

    const acc = await getChat({
      body: {
        messages,
        stream: true,
        max_tokens: 8192,
      },
      userId: user.id,
      model: "aleria",
      cbs: {
        onToken: (token) => {
          emit("workspace_plan_stream-chunk", {
            workspaceId,
            token,
          });
        },
      },
    });

    emit("workspace_plan_stream-finish", {
      workspaceId,
      acc,
    });
  };

type SavePayload = {
  workspaceId: string;
  steps: GeneratedStep[];
};

export const onPlanSave =
  (user: User, ulogger: Logger) => async (payload: SavePayload) => {
    const { workspaceId, steps } = payload;

    ulogger.log("on plan save payload", payload);

    const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    if (steps) {
      await db.transaction(async (tx) => {
        io.in(`user-${user.id}`).socketsJoin(`chat-${workspaceId}`);

        await tx.insert(stepsSchema).values(
          steps.map(({ details, name }, i) => ({
            details,
            name,
            workspaceId,
            order: i + 1,
          })),
        );

        emit("workspace_plan_saved", {
          workspaceId,
          chatIds: workspaceId,
        });
      });
    }
  };
