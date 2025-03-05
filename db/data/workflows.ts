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
import {
  chats,
  db,
  generateCompletion,
  getUserById,
  messages,
  sendCompletionReport,
  Step,
  steps,
  usersToChats,
  workflows,
  workflowStrategies,
} from "..";

export type CreateWorkflowPayload = {
  prompt: string;
  strategyId?: string;
  userId: string;
};

export const getWorkflows = async (userId: string) => {
  const userWorkflows = await db
    .select({
      workflows,
      userId: chats.userId,
    })
    .from(usersToChats)
    .where(eq(usersToChats.userId, userId))
    .innerJoin(workflows, eq(workflows.id, usersToChats.chatId))
    .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    .orderBy(desc(workflows.createdAt));

  const workflowIds = userWorkflows.map((w) => w.workflows.id);
  const workflowSteps = await db
    .select()
    .from(steps)
    .where(inArray(steps.workflowId, workflowIds));

  return userWorkflows.map((workflow) => ({
    ...workflow.workflows,
    userId: workflow.userId,
    steps: workflowSteps.filter(
      (step) => step.workflowId === workflow.workflows.id,
    ),
  }));
};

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

export const getStrategies = async (userId: string) => {
  return await db.query.workflowStrategies.findMany({
    where: or(
      eq(workflowStrategies.userId, userId),
      isNull(workflowStrategies.userId),
    ),
  });
};

export async function pinStrategy(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx
      .update(workflowStrategies)
      .set({ isPinned })
      .where(eq(workflowStrategies.id, id));
  });
}

export async function deleteStrategy(id: string) {
  await db.transaction(async (tx) => {
    await tx.delete(workflowStrategies).where(eq(workflowStrategies.id, id));
  });
}

export const getWorkflow = async (id: string) => {
  return db.query.workflows.findFirst({
    where: eq(workflows.id, id),
    with: { steps: { orderBy: steps.order } },
  });
};

// export async function getWorkflows(userId: string) {
//   return db.query.workflows.findMany({
//     where: eq(workflows.userId, userId),
//   });
// }

export async function createWorkflow(payload: CreateWorkflowPayload) {
  const { prompt, strategyId, userId } = payload;

  try {
    const strategy = strategyId
      ? await db.query.workflowStrategies.findFirst({
          where: eq(workflowStrategies.id, strategyId),
        })
      : null;

    if (strategy && strategy?.userId !== userId && strategy.userId !== null) {
      throw new Error("You do not have access to this strategy.");
    }

    const user = await getUserById(userId);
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
      7. DON'T ANSWER TO TEXT, IT IS NOT HELPFUL AND YOU WILL BE FIRED`,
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

    return db.transaction(async (tx) => {
      const [workflow] = await tx
        .insert(workflows)
        .values({
          name: title || prompt,
          prompt: prompt,
          strategyId: strategyId,
        })
        .returning();

      if (strategy?.steps) {
        await Promise.all(
          strategy.steps.map((step, i) =>
            tx.insert(steps).values({
              name: step.name,
              details: step.details,
              workflowId: workflow.id,
              order: i + 1,
              completed: false,
            }),
          ),
        );
      }

      await tx.insert(chats).values({
        id: workflow.id,
        name: title || prompt,
        userId,
        kind: "workflow",
      });

      await tx.insert(usersToChats).values({
        userId,
        chatId: workflow.id,
        role: "chat",
      });

      return workflow;
    });
  } catch (error) {
    await sendCompletionReport({
      message: `create workflow failed: ${error}`,
      user: await getUserById(userId),
      chatId: null,
      origin: "create workflow",
    });
  }
}

export async function deleteWorkflow(id: string) {
  return db.transaction(async (tx) => {
    await tx.delete(steps).where(eq(steps.workflowId, id));
    await tx.delete(workflows).where(eq(workflows.id, id));
  });
}

export async function pinWorkflow(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx.update(chats).set({ isPinned }).where(eq(chats.id, id));
  });
}

export async function addStep(workflowId: string) {
  const [{ count: stepCount }] = await db
    .select({ count: count() })
    .from(steps)
    .where(eq(steps.workflowId, workflowId));

  return db
    .insert(steps)
    .values({
      order: stepCount + 1,
      workflowId,
      name: "New Step",
      details: "Enter step details",
      completed: false,
    })
    .returning();
}

export async function setSteps(workflowId: string, newSteps: Step[]) {
  return db.transaction(async (tx) => {
    await tx.delete(steps).where(eq(steps.workflowId, workflowId));
    return tx.insert(steps).values(newSteps);
  });
}

export async function updateStep(
  stepId: string,
  updates: { name?: string; details?: string },
) {
  return db.update(steps).set(updates).where(eq(steps.id, stepId)).returning();
}

export async function deleteStep(stepId: string) {
  return db.delete(steps).where(eq(steps.id, stepId));
}

export async function revertWorkflow(id: string) {
  return db
    .update(workflows)
    .set({ result: null, status: "executing" })
    .where(eq(workflows.id, id));
}

export async function makeStrategy(id: string, userId: string) {
  const workflow = await getWorkflow(id);

  if (!workflow?.steps || !workflow.prompt) {
    throw new Error("Invalid workflow");
  }

  const newSteps = workflow.steps
    .sort((a, b) => a.order - b.order)
    .map(({ name, details }) => ({
      name,
      details,
    }));

  return db
    .insert(workflowStrategies)
    .values({
      name: workflow.name,
      prompt: workflow.prompt,
      userId,
      steps: newSteps,
    })
    .returning();
}

export async function publishWorkflow(id: string) {
  return db.update(workflows).set({ public: true }).where(eq(workflows.id, id));
}

export async function renameWorkflow(id: string, name: string) {
  console.debug({ id, name });
  await db
    .update(workflows)
    .set({ name })
    .where(eq(workflows.id, id))
    .returning();
}
