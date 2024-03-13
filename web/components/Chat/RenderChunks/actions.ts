"use server";

import { deleteAgent, updateAgent } from "@/app/actions";
import { Agent, Knowledge } from "@/types/common";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function onDeleteAgent(agent: Agent | undefined) {
  const { id } = agent || {};
  if (id) {
    try {
      await deleteAgent(id);
    } catch (err) {
      console.log("error occured while deleting agent: ", err);
      throw err;
    }
  }
  redirect("/")
}

export async function onClearAgent(agent: Agent | undefined) {
  const { id } = agent || {};
  if (id && agent) {
    try {
      await updateAgent(id, {
        ...agent,
        history: [],
      });
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }
}

export async function onDeleteKnowledge(
  fileName: string,
  agent: Agent | undefined,
) {
  const { knowledge, id } = agent || {};
  if (knowledge && agent && id) {
    const formattedKnowledge: Knowledge[] = knowledge?.filter(
      (file) => file.name != fileName,
    );
    try {
      await updateAgent(id, {
        ...agent,
        knowledge: formattedKnowledge,
      });
    } catch (err) {
      console.log("error occured while deleting knowledge: ", err);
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
      revalidatePath(`/chat/${id}`)
    } catch (err) {
      console.log(err);
      throw err;
    }
  }
}