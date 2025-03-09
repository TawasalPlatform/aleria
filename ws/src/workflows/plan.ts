import {
  db,
  getChatDocs,
  Model,
  steps,
  workflows,
  workflowStrategies,
  type ServerToClientEvents,
} from "@aleria/db";

import { get as getChat } from "@aleria/ws/src/chat/parser";
import { executePlan } from "@aleria/ws/src/workflows/execute";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { io } from "../";
import { type Logger } from "../logger";
import type { User } from "../socket";
import { getPlanSystemPrompt } from "./prompts";

export type Payload = {
  workflowId: string;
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
    return await db.query.workflowStrategies.findFirst({
      where: eq(workflowStrategies.id, strategyId),
    });
  }
}

export async function createPlan({
  payload,
  userId,
  user,
}: {
  payload: Payload;
  userId: string;
  user?: Partial<User>;
}) {
  const { workflowId, prompt, model } = payload;

  const workflow = await db.query.workflows.findFirst({
    where: eq(workflows.id, workflowId),
    with: { steps: true },
  });

  io.in(`user-${userId}`).socketsJoin(`workflow-${workflowId}`);

  const emit = (eventName: keyof ServerToClientEvents, payload?: any) => {
    io.to(`workflow-${workflowId}`).emit(eventName, payload);
  };

  const sources = await getChatDocs(workflowId);

  const messages = [
    {
      role: "system",
      content: getPlanSystemPrompt({
        docs: sources,
        strategy: await getStrategy(workflow?.strategyId),
      }),
    },
    { role: "user", content: prompt },
  ];

  if (workflow?.status !== "planning") {
    await db
      .update(workflows)
      .set({ status: "planning" })
      .where(eq(workflows.id, workflowId));
  }

  emit("workflow_updated", {
    workflowId,
  });

  const acc = await getChat({
    body: {
      messages,
      stream: true,
      max_tokens: 8192,
    },
    userId,
    chatId: workflowId,
    model: "aleria",
    user,
    onToken: (token, acc) => {
      emit("workflow_plan_stream-chunk", {
        workflowId,
        token,
        acc,
      });
    },
  });

  if (acc) {
    try {
      if (workflow?.steps && workflow?.steps.length > 0) {
        await db.delete(steps).where(eq(steps.workflowId, workflowId));
      }

      await db.insert(steps).values(
        parseAndValidateSteps(acc).map((step, i) => ({
          details: step.details,
          name: step.name,
          workflowId,
          order: i + 1,
        })),
      );
    } catch (err) {
      console.debug(`Error parsing plan steps: `, { err });
    }
  }

  emit("workflow_plan_stream-finish", {
    workflowId,
    acc,
  });
}

export const onPlan =
  (user: User, ulogger: Logger) => async (payload: Payload) =>
    await createPlan({ payload, userId: user.id, user });

type ExecutePayload = {
  userId: string;
  workflowId: string;
  prompt: string | null;
  model: Model;
};

export const onPlanAndExecute = async (payload: ExecutePayload) => {
  await createPlan({
    payload,
    userId: payload.userId,
  });

  await executePlan({
    payload,
    userId: payload.userId,
    autonomus: true,
  });
};
