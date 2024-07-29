import { and, desc, eq, isNull } from "drizzle-orm";
import {
  agents,
  db,
  usersToAgents,
  workspacesToAgents,
  workspacesToUsers,
} from "..";

export const findAgents = async (userId: string, limit?: number) => {
  const agentList = (
    await db
      .selectDistinct()
      .from(agents)
      .leftJoin(workspacesToAgents, eq(agents.id, workspacesToAgents.agentId))
      .where(
        and(isNull(workspacesToAgents.workspaceId), eq(agents.userId, userId)),
      )
      .orderBy(desc(agents.createdAt))
  ).map(({ agents }) => agents);

  const joinedAgentsList = (
    await db
      .select({ agents })
      .from(usersToAgents)
      .innerJoin(agents, eq(agents.id, usersToAgents.agentId))
      .leftJoin(workspacesToAgents, eq(agents.id, workspacesToAgents.agentId))
      .where(
        and(
          isNull(workspacesToAgents.workspaceId),
          eq(agents.userId, userId),
          eq(usersToAgents.userId, userId),
        ),
      )
  ).map(({ agents }) => agents);

  return [...agentList, ...joinedAgentsList];
};

export const findAgentsWithWorkspaces = async (userId: string) => {
  const agentList = await db
    .selectDistinct()
    .from(agents)
    .where(eq(agents.userId, userId))
    .orderBy(desc(agents.createdAt));

  const wsAgentList = (
    await db.query.workspacesToUsers.findMany({
      where: eq(workspacesToUsers.userId, userId),
      with: { workspace: { with: { agents: true } } },
    })
  )
    .flatMap(({ workspace }) => workspace.agents)
    .map(({ agentId }) => ({ id: agentId }));

  const joinedAgentsList = (
    await db
      .select({ agents })
      .from(usersToAgents)
      .where(eq(usersToAgents.userId, userId))
      .innerJoin(agents, eq(agents.id, usersToAgents.agentId))
  ).map(({ agents }) => agents);

  return [...agentList, ...joinedAgentsList, ...wsAgentList];
};

export function updateName(agentId: string, name: string) {
  return db
    .update(agents)
    .set({ name })
    .where(eq(agents.id, agentId))
    .returning({
      id: agents.id,
      name: agents.name,
    });
}

export function getAgent(agentId: string) {
  return db.query.agents.findFirst({ where: eq(agents.id, agentId) });
}
