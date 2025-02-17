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
  Step,
  steps,
  usersToChats,
  workspaces,
  workspaceStrategies,
} from "..";

export type CreateWorkspacePayload = {
  prompt: string;
  strategyId?: string;
  userId: string;
};

export const getWorkspaces = async (userId: string) => {
  const userWorkspaces = await db
    .select({
      workspaces,
      userId: chats.userId,
    })
    .from(usersToChats)
    .where(eq(usersToChats.userId, userId))
    .innerJoin(workspaces, eq(workspaces.id, usersToChats.chatId))
    .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    .orderBy(desc(workspaces.createdAt));

  const workspaceIds = userWorkspaces.map((w) => w.workspaces.id);
  const workspaceSteps = await db
    .select()
    .from(steps)
    .where(inArray(steps.workspaceId, workspaceIds));

  return userWorkspaces.map((workspace) => ({
    ...workspace.workspaces,
    userId: workspace.userId,
    steps: workspaceSteps.filter(
      (step) => step.workspaceId === workspace.workspaces.id,
    ),
  }));
};

export async function getWorkspacesWithChatList(userId: string) {
  const workspacesWithChat = await db
    .select({
      ...getTableColumns(workspaces),
      isPinned: chats.isPinned,
      userId: chats.userId,
    })
    .from(usersToChats)
    .where(eq(usersToChats.userId, userId))
    .innerJoin(workspaces, eq(workspaces.id, usersToChats.chatId))
    .innerJoin(chats, eq(chats.id, usersToChats.chatId))
    .orderBy(desc(workspaces.createdAt));

  const chatIdsSubquery = db
    .select({ id: chats.id })
    .from(chats)
    .innerJoin(workspaces, eq(workspaces.id, chats.id))
    .where(and(eq(chats.userId, userId), eq(workspaces.status, "executing")));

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

  const workspaceIds = workspacesWithChat.map((w) => w.id);
  const workspaceSteps = await db
    .select()
    .from(steps)
    .where(inArray(steps.workspaceId, workspaceIds));

  return workspacesWithChat.map((workspace) => ({
    ...workspace,
    ...result.find((r) => r.chatId === workspace.id),
    steps: workspaceSteps.filter((step) => step.workspaceId === workspace.id),
  }));
}

export const getStrategies = async (userId: string) => {
  return await db.query.workspaceStrategies.findMany({
    where: or(
      eq(workspaceStrategies.userId, userId),
      isNull(workspaceStrategies.userId),
    ),
  });
};

export async function pinStrategy(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx
      .update(workspaceStrategies)
      .set({ isPinned })
      .where(eq(workspaceStrategies.id, id));
  });
}

export async function deleteStrategy(id: string) {
  await db.transaction(async (tx) => {
    await tx.delete(workspaceStrategies).where(eq(workspaceStrategies.id, id));
  });
}

export const getWorkspace = async (id: string) => {
  return db.query.workspaces.findFirst({
    where: eq(workspaces.id, id),
    with: { steps: { orderBy: steps.order } },
  });
};

// export async function getWorkspaces(userId: string) {
//   return db.query.workspaces.findMany({
//     where: eq(workspaces.userId, userId),
//   });
// }

export async function createWorkspace(payload: CreateWorkspacePayload) {
  const { prompt, strategyId, userId } = payload;

  const strategy = strategyId
    ? await db.query.workspaceStrategies.findFirst({
        where: eq(workspaceStrategies.id, strategyId),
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

  const title = await generateCompletion(
    {
      messages,
      model: "qwen2_5",
    },
    user,
    "generate workspace title",
  );

  return db.transaction(async (tx) => {
    const [workspace] = await tx
      .insert(workspaces)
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
            workspaceId: workspace.id,
            order: i + 1,
            completed: false,
          }),
        ),
      );
    }

    await tx.insert(chats).values({
      id: workspace.id,
      name: title || prompt,
      userId,
      kind: "workspace",
    });

    await tx.insert(usersToChats).values({
      userId,
      chatId: workspace.id,
      role: "chat",
    });

    return workspace;
  });
}

export async function deleteWorkspace(id: string) {
  return db.transaction(async (tx) => {
    await tx.delete(steps).where(eq(steps.workspaceId, id));
    await tx.delete(workspaces).where(eq(workspaces.id, id));
  });
}

export async function pinWorkspace(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx.update(chats).set({ isPinned }).where(eq(chats.id, id));
  });
}

export async function addStep(workspaceId: string) {
  const [{ count: stepCount }] = await db
    .select({ count: count() })
    .from(steps)
    .where(eq(steps.workspaceId, workspaceId));

  return db
    .insert(steps)
    .values({
      order: stepCount + 1,
      workspaceId,
      name: "New Step",
      details: "Enter step details",
      completed: false,
    })
    .returning();
}

export async function setSteps(workspaceId: string, newSteps: Step[]) {
  return db.transaction(async (tx) => {
    await tx.delete(steps).where(eq(steps.workspaceId, workspaceId));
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

export async function revertWorkspace(id: string) {
  return db
    .update(workspaces)
    .set({ result: null, status: "executing" })
    .where(eq(workspaces.id, id));
}

export async function makeStrategy(id: string, userId: string) {
  const workspace = await getWorkspace(id);

  if (!workspace?.steps || !workspace.prompt) {
    throw new Error("Invalid workspace");
  }

  const newSteps = workspace.steps
    .sort((a, b) => a.order - b.order)
    .map(({ name, details }) => ({
      name,
      details,
    }));

  return db
    .insert(workspaceStrategies)
    .values({
      name: workspace.name,
      prompt: workspace.prompt,
      userId,
      steps: newSteps,
    })
    .returning();
}

export async function publishWorkspace(id: string) {
  return db
    .update(workspaces)
    .set({ public: true })
    .where(eq(workspaces.id, id));
}

export async function renameWorkspace(id: string, name: string) {
  console.debug({ id, name });
  await db
    .update(workspaces)
    .set({ name })
    .where(eq(workspaces.id, id))
    .returning();
}
