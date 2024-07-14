import { desc, eq } from "drizzle-orm";
import { db, workspaces, workspacesToUsers } from "..";

export const findWorkspaces = async (userId: string, limit?: number) => {
  const query = db
    .select({ workspaces })
    .from(workspacesToUsers)
    .where(eq(workspacesToUsers.userId, userId))
    .innerJoin(workspaces, eq(workspaces.id, workspacesToUsers.workspaceId))
    .orderBy(desc(workspaces.createdAt));

  if (limit !== undefined) {
    query.limit(limit);
  }

  return (await query).map(({ workspaces }) => workspaces);
};

export const getWorkspace = async (id: string) => {
  return db.query.workspaces.findFirst({ where: eq(workspaces.id, id) });
};
