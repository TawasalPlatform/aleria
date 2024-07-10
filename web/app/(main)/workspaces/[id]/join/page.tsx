import { getMe } from "@/app/actions";
import {
  db,
  usersToAgents,
  workspacesToAgents,
  workspacesToUsers,
} from "@aleria/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { id: string } }) {
  const user = await getMe();

  // const workspace = await db.query.agents.findFirst({
  //   where: eq(agents.id, params.id),
  // });

  // await sendEvent(
  //   {
  //     event: "user_joined",
  //     payload: {
  //       email: user?.email,
  //       agentName: agent?.name,
  //       userId: agent?.userId,
  //     },
  //   },
  //   "user",
  // );

  await db
    .insert(workspacesToUsers)
    .values({ userId: user.id, workspaceId: params.id })
    .onConflictDoNothing();

  const wsAgents = await db
    .select()
    .from(workspacesToAgents)
    .where(eq(workspacesToAgents.workspaceId, params.id));

  await db
    .insert(usersToAgents)
    .values(wsAgents.map(({ agentId }) => ({ userId: user.id, agentId })));

  return redirect(`/workspaces/${params.id}`);
}
