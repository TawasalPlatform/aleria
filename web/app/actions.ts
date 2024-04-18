"use server";

import { Agent } from "@/types/common";
import { revalidatePath } from "next/cache";

import { prompt as actionsPrompt } from "@/app/actions/index";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import { whitelist } from "@/middleware";
import { agents, db, queries } from "@aleria/drizzle";
import { Message, nanoid } from "ai";
import { redirect } from "next/navigation";

export async function createAgent(id: string) {
  const user = (await auth())?.user;
  try {
    await db.insert(agents).values({
      id,
      instructions: "",
      name: "New Agent",
      description: "",
      user: user.id,
      actionsPrompt,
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
    const agent = await queries.findAgent(id);
    if (agent?.user === user.id || whitelist.includes(user.email)) {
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
      const result = await queries.findAgents(user.id);
      console.log(result);
      return result;
    }
  } catch (error) {
    logger.log("cannot get agenst list", { error });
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

export async function deleteAgent(id: string) {
  try {
    await queries.deleteAgent(id);

    revalidatePath("/agents/" + id);
    revalidatePath("/");
  } catch (error) {
    logger.log("error while deleting agent: ", { error });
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
    return queries.getMessages(agentId);
  } catch (error) {
    logger.log("error occurred while getting messages list: ", { error });
    throw error;
  }
}

export async function updateMessages(agentId: string, history: Message[]) {
  try {
    await queries.replaceHistory(agentId, history);
  } catch (error) {
    logger.log("error occurred while updating messages: ", { error });
    throw error;
  }

  revalidatePath(`/agents/${agentId}`);
}

export async function createNewAgent() {
  try {
    const id = nanoid();

    await createAgent(id);
    redirect(`/agents/${id}`);
  } catch (error) {
    logger.error("cannot create agent", { error });
    throw error;
  }
}
