import { desc, eq } from "drizzle-orm";
import { chats, db, steps, usersToChats, workspaces } from "..";

export const getWorkspaces = async (userId: string) => {
  const userWorkspaces = (
    await db
      .select({ workspaces, userId: chats.userId })
      .from(usersToChats)
      .where(eq(usersToChats.userId, userId))
      .innerJoin(workspaces, eq(workspaces.id, usersToChats.chatId))
      .innerJoin(chats, eq(chats.id, usersToChats.chatId))
      .orderBy(desc(workspaces.createdAt))
  ).map(({ workspaces, userId }) => {
    return { ...workspaces, userId };
  });

  return [...userWorkspaces];
};

export const getWorkspace = async (id: string) => {
  return db.query.workspaces.findFirst({
    where: eq(workspaces.id, id),
    with: { steps: { orderBy: steps.order } },
  });
};
