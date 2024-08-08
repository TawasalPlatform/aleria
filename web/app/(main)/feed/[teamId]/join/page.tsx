import { getMe } from "@/app/actions";
import { db, teams, usersToTeams } from "@aleria/db";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { teamId: string } }) {
  const user = await getMe();

  const team = await db.query.teams.findFirst({
    where: eq(teams.id, params.teamId),
  });

  await sendEvent(
    {
      event: "new_member",
      payload: {
        userId: user?.id,
        email: user?.email,
        team: team?.name,
        teamId: params.teamId,
      },
    },
    "user",
  );

  await db
    .insert(usersToTeams)
    .values({ userId: user.id, teamId: params.teamId })
    .onConflictDoNothing();

  return redirect(`/feed/${params.teamId}`);
}
