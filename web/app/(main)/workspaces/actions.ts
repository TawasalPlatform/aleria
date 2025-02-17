"use server";

import {
  chats,
  db,
  generateCompletion,
  GeneratedStep,
  messages,
  Step,
  steps,
  usersToChats,
  workspaces,
  workspaceStrategies,
} from "@aleria/db";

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

export async function getWorkspace(id: string) {
  const workspace = db.query.workspaces.findFirst({
    where: eq(workspaces.id, id),
    with: { steps: true },
  });

  return workspace;
}

export async function createWorkspace(formData: FormData) {
  const user = await getMe();
  const prompt = formData.get("prompt") as string;
  const strategyId = formData.get("strategyId") as string;

  const strategy = strategyId
    ? await db.query.workspaceStrategies.findFirst({
        where: eq(workspaceStrategies.id, strategyId),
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

  const { id } = await db.transaction(async (tx) => {
    try {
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

      const title = await generateCompletion(
        {
          messages,
          model: "qwen2_5",
        },
        user,
        "generate workspace title",
      );

      const [workspace] = await tx
        .insert(workspaces)
        .values({ name: title || prompt, prompt, strategyId })
        .returning({ id: workspaces.id });

      if (strategy && strategy.steps.length > 0) {
        strategy?.steps?.map(async (step, i) => {
          await tx
            .insert(steps)
            .values({
              name: step.name,
              details: step.details,
              workspaceId: workspace.id,
              order: i + 1,
              completed: false,
            })
            .returning({ id: steps.id });
        });
      }

      const [chat] = await tx
        .insert(chats)
        .values({
          id: workspace.id,
          name: title || prompt,
          userId: user.id,
          kind: "workspace",
        })
        .returning();

      await tx
        .insert(usersToChats)
        .values({ userId: user.id, chatId: workspace.id, role: "chat" });

      return workspace;
    } catch (error) {
      logger.error("error while creating workspace: ", { error });
      throw error;
    }
  });

  redirect(`/workspaces/sources/${id}`);
}

export async function addStep(workspaceId: string) {
  try {
    const [{ count: stepCount }] = await db
      .select({ count: count() })
      .from(steps)
      .where(eq(steps.workspaceId, workspaceId));

    await db.insert(steps).values({
      order: stepCount + 1,
      workspaceId,
      name: "New Step",
      details: "Enter step details",
      completed: false,
    });

    revalidatePath(`/workspaces/${workspaceId}`);
  } catch (error) {
    logger.error("error while adding step: ", { error });
    throw error;
  }
}

export async function setSteps(workspaceId: string, newSteps: Step[]) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(steps).where(eq(steps.workspaceId, workspaceId));

      await tx.insert(steps).values(newSteps);
    });

    revalidatePath(`/workspaces/${workspaceId}`);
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

      revalidatePath(`/workspaces/${result.workspaceId}`);
    }
  } catch (error) {
    logger.error("error while deleting step: ", { error });
    throw error;
  }
}

export async function deleteStep(stepId: string, workspaceId: string) {
  try {
    await db.delete(steps).where(eq(steps.id, stepId));

    revalidatePath(`/workspaces/${workspaceId}`);
  } catch (error) {
    logger.error("error while deleting step: ", { error });
    throw error;
  }
}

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

export async function deleteWorkspace(id: string) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(steps).where(eq(steps.workspaceId, id));

      await tx.delete(workspaces).where(eq(workspaces.id, id));
    });

    revalidatePath("/");
  } catch (error) {
    logger.error("error while deleting workspace: ", { error });
    throw error;
  }
  redirect("/feed");
}

export async function revertWorkspace(id: string) {
  try {
    await db
      .update(workspaces)
      .set({ result: null, status: "executing" })
      .where(eq(workspaces.id, id));

    revalidatePath(`/workspaces/${id}`);
    redirect(`/workspaces/${id}`);
  } catch (error) {
    logger.error("error while reverting workspace: ", { error });
    throw error;
  }
}

export async function makeStrategy(id: string) {
  const workspace = await getWorkspace(id);
  const user = await getMe();

  if (!workspace) {
    return null;
  }

  if (workspace?.steps && workspace.prompt) {
    const newSteps = workspace.steps
      .sort((a, b) => a.order - b.order)
      .map(({ name, details }) => ({
        name,
        details,
      }));

    const [strategy] = await db
      .insert(workspaceStrategies)
      .values({
        name: workspace.name,
        prompt: workspace.prompt,
        userId: user.id,
        steps: newSteps,
      })
      .returning();

    revalidatePath("/workspaces/create");
    return strategy;
  }
}

export async function getStrategiesList(id: string) {
  return await db.query.workspaceStrategies.findMany({
    where: or(
      eq(workspaceStrategies.userId, id),
      isNull(workspaceStrategies.userId),
    ),
    orderBy: [desc(workspaceStrategies.createdAt)],
  });
}

export async function pinWorkspace(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx.update(chats).set({ isPinned }).where(eq(chats.id, id));
  });

  revalidatePath("/workspaces");
}

export async function pinStrategy(id: string, isPinned: boolean) {
  await db.transaction(async (tx) => {
    await tx
      .update(workspaceStrategies)
      .set({ isPinned })
      .where(eq(workspaceStrategies.id, id));
  });

  revalidatePath("/workspaces");
}

export async function deleteStrategy(id: string) {
  await db.transaction(async (tx) => {
    await tx.delete(workspaceStrategies).where(eq(workspaceStrategies.id, id));
  });

  revalidatePath("/workspaces");
}

export async function publishWorkspace(id: string) {
  try {
    await db
      .update(workspaces)
      .set({ public: true })
      .where(eq(workspaces.id, id));

    revalidatePath("/");
  } catch (error) {
    logger.error("error while publishing workspace: ", { error });
    throw error;
  }
}

export async function setTemplateSteps(id: string, newSteps: GeneratedStep[]) {
  await db
    .update(workspaceStrategies)
    .set({
      steps: newSteps,
    })
    .where(eq(workspaceStrategies.id, id));

  revalidatePath("/workspaces/templates");
}

export async function renameWorkspace(name: string, id: string) {
  const res = await api().workspaces[":workspaceId"].rename.$post({
    param: { workspaceId: id },
    json: { name },
  });
  if (res.ok) {
    revalidatePath(`/workspaces/${id}`);
  }
}
