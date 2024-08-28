import { desc, eq } from "drizzle-orm";
import { db, steps, usersToChats, workspaces, workspaceStrategies } from "..";

export const getWorkspaces = async (userId: string, limit?: number) => {
  const query = db
    .select({ workspaces })
    .from(usersToChats)
    .where(eq(usersToChats.userId, userId))
    .innerJoin(workspaces, eq(workspaces.id, usersToChats.chatId))
    .orderBy(desc(workspaces.createdAt));

  if (limit) {
    query.limit(limit);
  }

  return (await query).map(({ workspaces }) => workspaces);
};

export const getWorkspace = async (id: string) => {
  return db.query.workspaces.findFirst({
    where: eq(workspaces.id, id),
    with: { steps: { orderBy: steps.order } },
  });
};

export const getStrategy = async (id: string | null | undefined) => {
  if (id) {
    return db.query.workspaceStrategies.findFirst({
      where: eq(workspaceStrategies.id, id),
    });
  }
};
