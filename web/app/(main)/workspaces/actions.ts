"use server";

import {
  chats,
  db,
  messages,
  steps,
  usersToChats,
  Workspace,
  workspaces,
  workspaceStrategies,
} from "@aleria/db";

import logger from "@/lib/logger";

import { getMe } from "@/app/actions";
import { generateCompletion } from "@/lib/generate-completion";
import { count, eq, not } from "drizzle-orm";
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

      const title = await generateCompletion(messages, 0.1, 1000);

      const [workspace] = await tx
        .insert(workspaces)
        .values({ name: title || prompt, prompt, strategyId })
        .returning({ id: workspaces.id });

      if (strategy) {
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
        .values({ chatId: chat.id, userId: user.id })
        .returning();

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

export async function toggleStep(id: string) {
  const [step] = await db
    .update(steps)
    .set({ completed: not(steps.completed) })
    .where(eq(steps.id, id))
    .returning();

  const workspace = await getWorkspace(step.workspaceId);

  if (workspace?.steps.every(({ completed }) => completed)) {
    const wsMessages = await db.query.messages.findMany({
      where: eq(messages.chatId, step.workspaceId),
    });

    const wsResult = await generateCompletion(
      [
        ...wsMessages.map(({ content }) => ({
          content: content || "",
          role: "user",
        })),
        {
          role: "system",
          content: `Answer to initial user query: ${workspace.prompt}
Respond in Markdown format, presenting key points in a clear and visually appealing manner

First line must start with header in tag #
`,
        },
      ],
      0.1,
      1000,
    );

    await db
      .update(workspaces)
      .set({ status: "completed", result: wsResult })
      .where(eq(workspaces.id, step.workspaceId));
  }

  revalidatePath(`/workspaces/${workspace?.id}`);

  return workspace?.steps.map(({ completed, id, name }) => ({
    completed,
    id,
    name,
  }));
}
