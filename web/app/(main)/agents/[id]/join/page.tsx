import { auth } from "@/auth";
import { db, usersToAgents } from "@aleria/db";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { id: string } }) {
  const user = (await auth())?.user;

  await db
    .insert(usersToAgents)
    .values({ userId: user.id, agentId: params.id })
    .onConflictDoNothing();

  return redirect(`/agents/${params.id}`);
}
