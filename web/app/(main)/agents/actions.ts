"use server";

import { updateAgent } from "@/app/actions";
import { Agent } from "@/types/common";
import {
  agents,
  agentsSettings,
  db,
  docsToAgents,
  usersToAgents,
} from "@aleria/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import logger from "@/lib/logger";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";

export async function remove(agentId: string) {
  if (agentId) {
    try {
      await db.transaction(async (tx) => {
        await tx
          .delete(usersToAgents)
          .where(eq(usersToAgents.agentId, agentId));
        await tx.delete(docsToAgents).where(eq(docsToAgents.agentId, agentId));
        await tx.delete(agents).where(eq(agents.id, agentId));
      });

      revalidatePath("/agents/" + agentId);
      revalidatePath("/");
    } catch (err) {
      logger.error("error deleting agent: ", { agentId, err });
      throw err;
    }
  }
}

export async function deleteAgent(agentId: string) {
  if (agentId) {
    try {
      const params = {
        event: "agent_deleted",
        agentId,
        payload: {
          agentId,
        },
      };

      await sendEvent(params, "agent");
    } catch (err) {
      logger.error("error deleting agent", { agentId, err });
    }
  }
  redirect("/agents");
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

export async function updateSettings(
  id: string | undefined,
  settings: Settings,
) {
  try {
    if (id) {
      const res = await db
        .update(agentsSettings)
        .set(settings)
        .where(eq(agentsSettings.agentId, id));

      console.log({ res });
      revalidatePath("/agents/" + id);

      return res;
    }
  } catch (e) {
    logger.error("failed update settings", { e });
  }
}

export async function updateMemory(
  userId: string | null | undefined,
  messageIds: string[],
) {
  try {
    if (userId) {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_JOBS_API_URL}/summarize/${userId}`,
        {
          method: "POST",
          body: JSON.stringify({ messageIds }),
          headers: {
            Accept: "application/json",
          },
        },
      );
      logger.log("sent history for summarize: ", { response });
    }
  } catch (err) {
    logger.error("error updating memory: ", { err });
  }
}

export async function revalidateAgentDataroom(id: string) {
  revalidatePath(`/agents/${id}/dataroom`);
}

export async function revalidateWsSources(id: string) {
  revalidatePath(`/workspaces/sources/${id}`);
}
