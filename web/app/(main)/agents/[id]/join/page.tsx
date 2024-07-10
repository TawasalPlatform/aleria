import { getMe } from "@/app/actions";
import { agents, db, usersToAgents } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { id: string } }) {
  const user = await getMe();

  const agent = await db.query.agents.findFirst({
    where: eq(agents.id, params.id),
  });

  await sendEvent(
    {
      event: "user_joined",
      user_id: agent?.userId,
      payload: {
        userId: user?.id,
        email: user?.email,
        agentName: agent?.name,
      },
    },
    "user",
  );

  await db
    .insert(usersToAgents)
    .values({ userId: user.id, agentId: params.id })
    .onConflictDoNothing();

  return redirect(`/agents/${params.id}`);
}
