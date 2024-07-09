"use server";

import {
  db,
  workspaces,
  workspacesToAgents,
  workspacesToUsers,
} from "@aleria/db";

import logger from "@/lib/logger";

import { getMe } from "@/app/actions";
import { generateCompletion } from "@/lib/generate-completion";
import { Workspace } from "@/types/common";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getWorkspace(id: string) {
  const user = await getMe();

  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, id));

  const [access] = await db
    .select({ userId: workspacesToUsers.userId })
    .from(workspacesToUsers)
    .where(eq(workspacesToUsers.userId, user.id));

  if (access?.userId) {
    return workspace;
  }

  return null;
}

export async function createWorkspace(formData: FormData) {
  const user = await getMe();
  const prompt = formData.get("prompt") as string;

  const { id } = await db.transaction(async (tx) => {
    try {
      const messages = [
        {
          role: "system",
          content: `You are a highly skilled assistant who specializes in creating concise and clear titles for plans. Your task is to generate a title based on a given idea for a plan. The title should be succinct, capturing the essence of the idea in a clear and engaging manner. DO NOT USE QUOTES AROUND YOUR ANSWER, DO NOT USE "" AT ALL. 

      #### Input Example:
      plan trip to korea for 5 people
      
      #### Expected Output:
      Trip to Korea for Group of 5
      
      #### Guidelines:
      1. Focus on creating a title that is clear and to the point.
      2. Maintain the main elements of the idea provided.
      3. Ensure the title is engaging and professional.
      4. Output WITHOUT quotes, DO NOT USE ""`,
        },
        { role: "user", content: prompt },
      ];

      const title = await generateCompletion(messages, 0.1, 1000);

      const [workspace] = await tx
        .insert(workspaces)
        .values({ name: title || prompt, prompt })
        .returning({ id: workspaces.id });

      await tx
        .insert(workspacesToUsers)
        .values({ userId: user.id, workspaceId: workspace.id });

      return workspace;
    } catch (error) {
      logger.error("error while creating workspace: ", { error });
      throw error;
    }
  });

  redirect(`/workspaces/sources/${id}`);
}

export async function updateWorkspace(values: Partial<Workspace>, id: string) {
  try {
    const [workspace] = await db
      .update(workspaces)
      .set(values)
      .where(eq(workspaces.id, id))
      .returning();

    revalidatePath("/");
    return workspace;
  } catch (error) {
    logger.error("error while creating workspace: ", { error });
    throw error;
  }
}

export async function deleteWorkspace(id: string) {
  try {
    await db.transaction(async (tx) => {
      await tx
        .delete(workspacesToUsers)
        .where(eq(workspacesToUsers.workspaceId, id));
      await tx
        .delete(workspacesToAgents)
        .where(eq(workspacesToAgents.workspaceId, id));
      await tx.delete(workspaces).where(eq(workspaces.id, id));
    });

    revalidatePath("/");
  } catch (error) {
    logger.error("error while creating workspace: ", { error });
    throw error;
  }
  redirect("/feed");
}
