import { desc, eq } from "drizzle-orm";
import { agents, db, usersToAgents } from "..";

export const findAgents = async (userId: string) => {
  const agentList = await db.query.agents.findMany({
    where: eq(agents.user, userId),
    orderBy: [desc(agents.createdAt)],
  });

  const joinedAgentsList = (
    await db
      .select({ agents })
      .from(usersToAgents)
      .where(eq(usersToAgents.userId, userId))
      .innerJoin(agents, eq(agents.id, usersToAgents.agentId))
  ).map(({ agents }) => agents);

  return [...agentList, ...joinedAgentsList];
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
