"use server";

import { updateAgent } from "@/app/actions";
import logger from "@/lib/logger";
import { Agent } from "@/types/common";
import { redirect } from "next/navigation";

export async function editAgent(agent: Agent, formData: FormData) {
  const name = formData.get("name");
  const instructions = formData.get("instructions");
  const description = formData.get("description");
  const actionsPrompt = formData.get("actionsPrompt");
  try {
    await updateAgent(agent.id, {
      ...agent,
      name: name as string,
      instructions: instructions as string,
      description: description as string,
      actionsPrompt: actionsPrompt as string,
    });
  } catch (error) {
    logger.error("error while editing agent", { error });
    throw error;
  }
  redirect(`/agents/${agent.id}`);
}
