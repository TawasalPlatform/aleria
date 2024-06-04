"use server";

import { Agent } from "@/types/common";
import { revalidatePath } from "next/cache";

import { whitelist } from "@/app/auth/whitelist";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import { agents, db, findAgents, messages, usersToAgents } from "@aleria/db";
import { asc, eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { redirect } from "next/navigation";

const nanoid = customAlphabet(
  "ABCDEGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuwxyz",
  7,
);

export async function me() {
  return (await auth())?.user;
}

export async function createAgent(id: string) {
  const user = (await auth())?.user;
  try {
    await db.insert(agents).values({
      id,
      instructions: "",
      name: "New Agent",
      description: "",
      user: user.id,
      actionsPrompt: "",
    });

    revalidatePath("/");
  } catch (error) {
    logger.error("error while creating agent: ", { error });
    throw error;
  }
}

export async function getAgent(id: string) {
  const user = (await auth())?.user;

  try {
    logger.info("getting agent", { id });

    const agent = await db.query.agents.findFirst({
      where: eq(agents.id, id),
      with: {
        settings: true,
      },
    });

    const access = (
      await db
        .select()
        .from(usersToAgents)
        .where(eq(usersToAgents.userId, user.id))
    )
      ?.map(({ agentId }) => agentId)
      ?.includes(id);

    if (agent?.user === user.id || access || whitelist.includes(user.email)) {
      return agent;
    }

    return null;
  } catch (error) {
    logger.error("cannot get agent", { error });
    throw error;
  }
}

export async function getAgentsList() {
  const user = (await auth())?.user;

  try {
    if (user?.id) {
      const agentList = await findAgents(user.id);

      return agentList;
    }
  } catch (error) {
    logger.log("cannot get agents list", { error });
    throw error;
  }
}

export async function updateAgent(id: string, agent: Agent) {
  const { name, description, instructions, actionsPrompt } = agent;

  try {
    await db
      .insert(agents)
      .values({
        id,
        name,
        description,
        instructions,
        actionsPrompt,
      })
      .onConflictDoUpdate({
        target: agents.id,
        set: {
          name,
          description,
          instructions,
          actionsPrompt,
        },
      });

    revalidatePath("/agents/" + id);
    revalidatePath("/");
  } catch (error) {
    logger.log("cannot update agent", { error });
    throw error;
  }
}

export async function addCustomAction(action: string, agent: Agent) {
  const { id, actionsPrompt } = agent || {};
  try {
    if (!actionsPrompt.includes(action)) {
      await updateAgent(id, {
        ...agent,
        actionsPrompt: actionsPrompt + "\n" + action,
      });
      revalidatePath(`/agents/${id}/edit`);
    }
    return;
  } catch (error) {
    logger.log("cannot add custom action", { error });
    throw error;
  }
}

export async function getHistory(agentId: string) {
  try {
    return await db.query.messages.findMany({
      where: eq(messages.agentId, agentId),
      with: { user: { columns: { email: true } } },
      orderBy: [asc(messages.timestamp)],
    });
  } catch (error) {
    logger.log("error occurred while getting messages list: ", { error });
    throw error;
  }
}

export async function createNewAgent() {
  const id = nanoid(7);
  await createAgent(id);

  redirect(`/agents/${id}`);
}
