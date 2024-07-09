"use server";

import { Agent, GroupedMessages } from "@/types/common";
import { revalidatePath } from "next/cache";

import { whitelist } from "@/app/auth/whitelist";
import { auth } from "@/auth";
import logger from "@/lib/logger";
import {
  agents,
  db,
  findAgents,
  findWorkspaces,
  messages,
  usersToAgents,
} from "@aleria/db";
import { desc, eq, sql } from "drizzle-orm";
import { sortBy } from "lodash";
import { customAlphabet } from "nanoid";
import { redirect } from "next/navigation";

const nanoid = customAlphabet(
  "ABCDEGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuwxyz",
  7,
);

export async function getMe() {
  const user = (await auth())?.user;

  if (user) {
    return user;
  } else {
    redirect("/auth/sign-in");
  }
}

export async function createAgent(id: string) {
  const user = await getMe();
  if (user) {
    try {
      await db.insert(agents).values({
        id,
        instructions: "",
        name: "New Agent",
        description: "",
        userId: user.id,
      });

      revalidatePath("/");
    } catch (error) {
      logger.error("error while creating agent: ", { error });
      throw error;
    }
  }
}

export async function getAgent(id: string) {
  const user = await getMe();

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

    if (agent?.userId === user.id || access || whitelist.includes(user.email)) {
      return agent;
    }

    return null;
  } catch (error) {
    logger.error("cannot get agent", { error });
    throw error;
  }
}

export async function getAgentsList(limit?: number) {
  const user = await getMe();

  try {
    const agentList = await db.query.agents.findMany({
      where: eq(agents.userId, user.id),
      orderBy: [desc(agents.createdAt)],
      limit: limit,
    });

    const joinedAgentsList = (
      await db
        .select({ agents })
        .from(usersToAgents)
        .where(eq(usersToAgents.userId, user.id))
        .innerJoin(agents, eq(agents.id, usersToAgents.agentId))
    ).map(({ agents }) => agents);

    return sortBy([...agentList, ...joinedAgentsList], "created_at");
  } catch (error) {
    logger.log("cannot get agents list", { error });
    throw error;
  }
}

export async function getAgentsWithoutWorkspaces(limit?: number) {
  const user = await getMe();

  try {
    return await findAgents(user.id, limit);
  } catch (error) {
    logger.log("cannot get agents list", { error });
    throw error;
  }
}

export async function getWorkspacesList(limit?: number) {
  const user = await getMe();

  try {
    const workspaceList = await findWorkspaces(user.id, limit);

    return workspaceList;
  } catch (error) {
    logger.log("cannot get agents list", { error });
    throw error;
  }
}

export async function updateAgent(id: string, agent: Agent) {
  const { name, description, instructions } = agent;

  try {
    await db
      .insert(agents)
      .values({
        id,
        name,
        description,
        instructions,
      })
      .onConflictDoUpdate({
        target: agents.id,
        set: {
          name,
          description,
          instructions,
        },
      });

    revalidatePath("/agents/" + id);
    revalidatePath("/");
  } catch (error) {
    logger.log("cannot update agent", { error });
    throw error;
  }
}

export async function getHistory(agentId: string): Promise<GroupedMessages> {
  try {
    const subquery = sql`(
      SELECT
        CASE
          WHEN cast(${messages.timestamp} as date) = current_date THEN 'Today'
          ELSE to_char(${messages.timestamp}, 'FMDay, FMDD FMMonth')
        END AS date,
        id, agent_id AS "agentId", role, content, timestamp, user_id AS "userId",
        cast(${messages.timestamp} as date) AS raw_date
      FROM messages
      WHERE
        agent_id = ${agentId}
      ORDER BY timestamp ASC
    ) AS t`;

    const query = sql`
      SELECT
        date,
        json_agg(t.*) AS messages
      FROM ${subquery}
      GROUP BY date, raw_date
      ORDER BY raw_date ASC`;

    return db.execute(query);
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
