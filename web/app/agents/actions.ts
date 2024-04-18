"use server";

import { deleteAgent, updateAgent, updateMessages } from "@/app/actions";
import { Agent } from "@/types/common";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import logger from "@/lib/logger";

export async function onDeleteAgent(id: string) {
  if (id) {
    try {
      await deleteAgent(id);
    } catch (err) {
      logger.error("error deleting agent: ", { id, err });
      throw err;
    }
  }

  redirect("/");
}

export async function onClearAgent(id: string) {
  if (id) {
    try {
      await updateMessages(id, []);
    } catch (err) {
      logger.error("error clearing history: ", { id, err });
      throw err;
    }
  }
}

export async function handleChangeName(
  agentName: string,
  agent: Agent | undefined,
) {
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
