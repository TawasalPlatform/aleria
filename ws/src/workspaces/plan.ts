import {
  db,
  getChatDocs,
  Model,
  steps,
  workspaces,
  workspaceStrategies,
  type ServerToClientEvents,
} from "@aleria/db";

import { executePlan } from "@/workspaces/execute";
import { get as getChat } from "@aleria/ws/src/chat/parser";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { io } from "../";
import { type Logger } from "../logger";
import type { User } from "../socket";
import { getPlanSystemPrompt } from "./prompts";

type Payload = {
  workspaceId: string;
  prompt: string | null;
  model: Model;
};

const stepsSchema = z.array(
  z.object({
    name: z.string(),
    details: z.string(),
  }),
);

function parseAndValidateSteps(
  jsonData: string,
): { name: string; details: string }[] {
  try {
    return stepsSchema.parse(JSON.parse(jsonData));
  } catch (error: any) {
    throw new Error(`Failed to parse and validate ${error.message}`);
  }
}

async function getStrategy(strategyId?: string | null) {
  if (strategyId) {
    return await db.query.workspaceStrategies.findFirst({
      where: eq(workspaceStrategies.id, strategyId),
    });
  }
}

export async function createPlan({
  payload,
  userId,
}: {
  payload: Payload;
  userId: string;
}) {
  const { workspaceId, prompt, model } = payload;

  const workspace = await db.query.workspaces.findFirst({
    where: eq(workspaces.id, workspaceId),
    with: { steps: true },
  });

  io.in(`user-${userId}`).socketsJoin(`workspace-${workspaceId}`);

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

  if (workspace?.status !== "planning") {
    await db
      .update(workspaces)
      .set({ status: "planning" })
      .where(eq(workspaces.id, workspaceId));
  }

  const acc = await getChat({
    body: {
      messages,
      stream: true,
      max_tokens: 8192,
    },
    userId,
    model: model === "llama" ? "llama" : "aleria2_5",
    // model: "llama",
    cbs: {
      onToken: (token, acc) => {
        emit("workspace_plan_stream-chunk", {
          workspaceId,
          token,
          acc,
        });
      },
    },
  });

  if (acc) {
    try {
      if (workspace?.steps && workspace?.steps.length > 0) {
        await db.delete(steps).where(eq(steps.workspaceId, workspaceId));
      }

      await db.insert(steps).values(
        parseAndValidateSteps(acc).map((step, i) => ({
          details: step.details,
          name: step.name,
          workspaceId,
          order: i + 1,
        })),
      );
    } catch (err) {
      console.debug(`Error parsing plan steps: `, { err });
    }
  }

  emit("workspace_plan_stream-finish", {
    workspaceId,
    acc,
  });
}

export const onPlan =
  (user: User, ulogger: Logger) => async (payload: Payload) =>
    await createPlan({ payload, userId: user.id });

type ExecutePayload = {
  userId: string;
  workspaceId: string;
  prompt: string | null;
};

export const onPlanAndExecute = async (payload: ExecutePayload) => {
  await createPlan({
    payload: { ...payload, model: "aleria2_5" },
    userId: payload.userId,
  });
  await executePlan({
    payload: { ...payload, model: "aleria2_5" },
    userId: payload.userId,
    autonomus: true,
  });
};
