"use server";

import {
  chats,
  db,
  GeneratedStep,
  messages,
  Step,
  steps,
  usersToChats,
  workflows,
  workflowStrategies,
} from "@aleria/db";
import { generateCompletion, sendCompletionReport } from "@aleria/db/lib";

import logger from "@/lib/logger";

import { api } from "@/api-client";
import { getMe } from "@/app/actions";
import {
  and,
  count,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getWorkflow(id: string) {
  const workflow = db.query.workflows.findFirst({
    where: eq(workflows.id, id),
    with: { steps: true },
  });

  return workflow;
}

export async function createWorkflow(formData: FormData) {
  const user = await getMe();
  const prompt = formData.get("prompt") as string;
  const strategyId = formData.get("strategyId") as string;

  const strategy = strategyId
    ? await db.query.workflowStrategies.findFirst({
        where: eq(workflowStrategies.id, strategyId),
      })
    : null;

  if (strategy && strategy?.userId !== user.id && strategy.userId !== null) {
    logger.error("User tried to use someone else's strategy.", {
      user,
      strategy,
    });
    throw new Error("You do not have access to this strategy.");
  }

  if (strategy?.steps.length === 0) {
    logger.error("User tried to use empty strategy.", {
      user,
      strategy,
    });
    throw new Error("You are trying to use empty strategy.");
  }

  let workflowId;

  try {
    const { id } = await db.transaction(async (tx) => {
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

      const title = await generateCompletion({
        messages,
        model: "qwen2_5",
      });

      const [workflow] = await tx
        .insert(workflows)
        .values({ name: title || prompt, prompt, strategyId })
        .returning({ id: workflows.id });

      if (strategy && strategy.steps.length > 0) {
        strategy?.steps?.map(async (step, i) => {
          await tx
            .insert(steps)
            .values({
              name: step.name,
              details: step.details,
              workflowId: workflow.id,
              order: i + 1,
              completed: false,
            })
            .returning({ id: steps.id });
        });
      }

      const [chat] = await tx
        .insert(chats)
        .values({
          id: workflow.id,
          name: title || prompt,
          userId: user.id,
          kind: "workflow",
        })
        .returning();

      await tx
        .insert(usersToChats)
        .values({ userId: user.id, chatId: workflow.id, role: "chat" });

      return workflow;
    });

    workflowId = id;
  } catch (error: any) {
    await sendCompletionReport({
      message: `generate completion failed: ${error}`,
      user,
      origin: "generate workflow title",
    });
    logger.error("error while creating workflow: ", { error });
  }

  if (workflowId) redirect(`/workflows/sources/${workflowId}`);
}

export async function addStep(workflowId: string) {
  try {
    const [{ count: stepCount }] = await db
      .select({ count: count() })
      .from(steps)
      .where(eq(steps.workflowId, workflowId));

    await db.insert(steps).values({
      order: stepCount + 1,
      workflowId,
      name: "New Step",
      details: "Enter step details",
      completed: false,
    });

    revalidatePath(`/workflows/${workflowId}`);
  } catch (error) {
    logger.error("error while adding step: ", { error });
    throw error;
  }
}

export async function setSteps(workflowId: string, newSteps: Step[]) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(steps).where(eq(steps.workflowId, workflowId));

      await tx.insert(steps).values(newSteps);
    });

    revalidatePath(`/workflows/${workflowId}`);
  } catch (error) {
    logger.error("error while moving step: ", { error });
    throw error;
  }
}

export async function editStep(stepId: string, formData: FormData) {
  const name = formData.get("name")?.toString();
  const details = formData.get("details")?.toString();

  try {
    if (name || details) {
      const [result] = await db
        .update(steps)
        .set({
          ...(name && { name }),
          ...(details && { details }),
        })
        .where(eq(steps.id, stepId))
        .returning();

      revalidatePath(`/workflows/${result.workflowId}`);
    }
  } catch (error) {
    logger.error("error while deleting step: ", { error });
    throw error;
  }
}

export async function deleteStep(stepId: string, workflowId: string) {
  try {
    await db.delete(steps).where(eq(steps.id, stepId));

    revalidatePath(`/workflows/${workflowId}`);
  } catch (error) {
    logger.error("error while deleting step: ", { error });
    throw error;
  }
}

export async function getWorkflowsWithChatList(userId: string) {
  const workflowsWithChat = await db
    .select({
      ...getTableColumns(workflows),
      isPinned: chats.isPinned,
      userId: chats.userId,
    })
    .from(usersToChats)
    .where(eq(usersToChats.userId, userId))
    .innerJoin(workflows, eq(workflows.id, usersToChats.chatId))
    .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    .orderBy(desc(workflows.createdAt));

  const chatIdsSubquery = db
    .select({ id: chats.id })
    .from(chats)
    .innerJoin(workflows, eq(workflows.id, chats.id))
    .where(and(eq(chats.userId, userId), eq(workflows.status, "executing")));

  const latestTimestampSubquery = db
    .select({
      chatId: messages.chatId,
      maxTimestamp: sql<string>`MAX(${messages.timestamp})`.as("maxTimestamp"),
    })
    .from(messages)
    .where(eq(messages.role, "assistant"))
    .groupBy(messages.chatId)
    .as("latest_timestamps");

  const result = await db
    .select({
      chatId: messages.chatId,
      content: messages.content,
    })
    .from(messages)
    .innerJoin(
      latestTimestampSubquery,
      and(
        eq(messages.chatId, latestTimestampSubquery.chatId),
        eq(messages.timestamp, latestTimestampSubquery.maxTimestamp),
      ),
    )
    .where(
      and(
        eq(messages.role, "assistant"),
        inArray(messages.chatId, chatIdsSubquery),
      ),
    );

  const workflowIds = workflowsWithChat.map((w) => w.id);
  const workflowSteps = await db
    .select()
    .from(steps)
    .where(inArray(steps.workflowId, workflowIds));

  return workflowsWithChat.map((workflow) => ({
    ...workflow,
    ...result.find((r) => r.chatId === workflow.id),
    steps: workflowSteps.filter((step) => step.workflowId === workflow.id),
  }));
}

export async function deleteWorkflow(id: string) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(steps).where(eq(steps.workflowId, id));

      await tx.delete(workflows).where(eq(workflows.id, id));
    });

    revalidatePath("/");
  } catch (error) {
    logger.error("error while deleting workflow: ", { error });
    throw error;
  }
  redirect("/feed");
}

export async function revertWorkflow(id: string) {
  try {
    await db
      .update(workflows)
      .set({ result: null, status: "executing" })
      .where(eq(workflows.id, id));

    revalidatePath(`/workflows/${id}`);
    redirect(`/workflows/${id}`);
  } catch (error) {
    logger.error("error while reverting workflow: ", { error });
    throw error;
  }
}

export async function makeStrategy(id: string) {
  const workflow = await getWorkflow(id);
  const user = await getMe();

  if (!workflow) {
    return null;
  }

  if (workflow?.steps && workflow.prompt) {
    const newSteps = workflow.steps
      .sort((a, b) => a.order - b.order)
      .map(({ name, details }) => ({
        name,
        details,
      }));

    const [strategy] = await db
      .insert(workflowStrategies)
      .values({
        name: workflow.name,
        prompt: workflow.prompt,
        userId: user.id,
        steps: newSteps,
      })
      .returning();

    revalidatePath("/workflows/create");
    return strategy;
  }
}

export async function getStrategiesList(id: string) {
  return await db.query.workflowStrategies.findMany({
    where: or(
      eq(workflowStrategies.userId, id),
      isNull(workflowStrategies.userId),
    ),
    orderBy: [desc(workflowStrategies.createdAt)],
  });
}

export async function pinWorkflow(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx.update(chats).set({ isPinned }).where(eq(chats.id, id));
  });

  revalidatePath("/workflows");
}

export async function pinStrategy(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx
      .update(workflowStrategies)
      .set({ isPinned })
      .where(eq(workflowStrategies.id, id));
  });

  revalidatePath("/workflows");
}

export async function deleteStrategy(id: string) {
  await db.transaction(async (tx) => {
    await tx.delete(workflowStrategies).where(eq(workflowStrategies.id, id));
  });

  revalidatePath("/workflows");
}

export async function publishWorkflow(id: string) {
  try {
    await db
      .update(workflows)
      .set({ public: true })
      .where(eq(workflows.id, id));

    revalidatePath("/");
  } catch (error) {
    logger.error("error while publishing workflow: ", { error });
    throw error;
  }
}

export async function setTemplateSteps(id: string, newSteps: GeneratedStep[]) {
  await db
    .update(workflowStrategies)
    .set({
      steps: newSteps,
    })
    .where(eq(workflowStrategies.id, id));

  revalidatePath("/workflows/templates");
}

export async function renameWorkflow(name: string, id: string) {
  const res = await api().workflows[":workflowId"].rename.$post({
    param: { workflowId: id },
    json: { name },
  });
  if (res.ok) {
    revalidatePath(`/workflows/${id}`);
  }
}
