"use server";

import { updateAgent } from "@/app/actions";
import logger from "@/lib/logger";
import { Agent } from "@/types/common";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { redirect } from "next/navigation";

export async function editAgent(agent: Agent, formData: FormData) {
  const name = formData.get("name") as string;

  try {
    await updateAgent(agent.id, {
      ...agent,
      name,
    });

    await sendEvent(
      {
        event: "agent_actions-edited",
        agentId: agent.id,
        payload: {
          agentId: agent.id,
        },
      },
      "agent",
    );
  } catch (error) {
    logger.error("error while editing agent", { error });
    throw error;
  }
  redirect(`/agents/${agent.id}`);
}
