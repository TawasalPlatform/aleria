"use server";

import { updateAgent, updateMessages } from "@/app/actions";
import { Agent } from "@/types/common";
import { queries } from "@aleria/drizzle";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import logger from "@/lib/logger";

export async function remove(id: string) {
  if (id) {
    try {
      await queries.deleteAgent(id);

      revalidatePath("/agents/" + id);
      revalidatePath("/");
    } catch (err) {
      logger.error("error deleting agent: ", { id, err });
      throw err;
    }
  }

  redirect("/");
}

export async function clearHistory(id: string) {
  if (id) {
    try {
      await updateMessages(id, []);
    } catch (err) {
      logger.error("error clearing history: ", { id, err });
      throw err;
    }
  }
}

export async function changeName(agentName: string, agent: Agent | undefined) {
  const { id, name } = agent || {};

  if (name !== agentName && id && agent) {
    try {
      await updateAgent(id, {
        ...agent,
        name: agentName,
      });

      revalidatePath(`/agents/${id}`);
    } catch (err) {
      logger.error("error renaming agent: ", { id, err });
      throw err;
    }
  }
}

type Settings = {
  voiceEnabled: boolean;
};

export async function updateSettings(id: string, settings: Settings) {
  try {
    console.log({ queries });

    const res = await queries.updateAgentSettings(id, settings);

    console.log({ res });

    return res;

    revalidatePath("/agents/" + id);
  } catch (e) {
    logger.error("failed update settings", { e });
  }
}
