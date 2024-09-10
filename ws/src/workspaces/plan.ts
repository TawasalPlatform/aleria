import {
  db,
  getChatDocs,
  Model,
  steps as stepsSchema,
  workspaces,
  workspaceStrategies,
  type GeneratedStep,
  type ServerToClientEvents,
} from "@aleria/db";

import { get as getChat } from "@aleria/ws/src/chat/parser";
import { eq } from "drizzle-orm";
import { io } from "../";
import { type Logger } from "../logger";
import type { User } from "../socket";
import { getPlanSystemPrompt } from "./prompts";

type Payload = {
  workspaceId: string;
  prompt: string | null;
  model: Model;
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
      { role: "user", content: prompt },
    ];

    const acc = await getChat({
      body: {
        messages,
        stream: true,
        max_tokens: 8192,
      },
      userId: user.id,
      model: payload.model,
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
  strategy: string | null;
};

export const onPlanSave =
  (user: User, ulogger: Logger) => async (payload: SavePayload) => {
    const { workspaceId, steps, strategy } = payload;

    ulogger.log("on plan save payload", payload);

    const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
      io.to(`workspace-${workspaceId}`).emit(eventName, payload);
    };

    if (steps) {
      steps.map(async (step, index) => {
        await db
          .insert(stepsSchema)
          .values({
            id: step?.id,
            details: step.details,
            name: step.name,
            workspaceId,
            order: index + 1,
          })
          .onConflictDoUpdate({
            target: stepsSchema.id,
            set: { ...step, order: index + 1 },
          });
      });

      io.in(`user-${user.id}`).socketsJoin(`workspace-${workspaceId}`);

      emit("workspace_plan_saved", {
        workspaceId,
        chatIds: workspaceId,
      });
    }
  };
