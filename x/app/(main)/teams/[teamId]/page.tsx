import { Team } from "@/app/(main)/teams/team";
import { User } from "@/app/(main)/teams/user";
import { getMe } from "@/app/actions";
import { db, teams, usersToTeams } from "@aleria/db";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Teams(props: {
  params: Promise<{ teamId: string }>;
}) {
  const params = await props.params;
  const user = await getMe();

  const extendedTeam = await db.query.usersToTeams.findFirst({
    where: eq(usersToTeams.teamId, params.teamId),
    with: {
      team: {
        with: {
          users: { with: { user: true, team: true } },
        },
      },
    },
  });

  if (extendedTeam?.team.parentTeamId) {
    const [parentTeam] = await db
      .select()
      .from(teams)
      .where(eq(teams.id, extendedTeam?.team.parentTeamId))
      .innerJoin(usersToTeams, eq(teams.id, usersToTeams.teamId));

    if (parentTeam.users_to_teams.role !== "owner") {
      redirect("/teams");
    }
  } else {
    if (extendedTeam?.userId !== user.id) {
      redirect("/teams");
    }
  }

  const subTeams = await db.query.teams.findMany({
    where: eq(teams.parentTeamId, params.teamId),
    with: {
      users: { with: { user: true, team: true } },
    },
  });

  return (
    <main className="grow px-4 md:container md:px-5">
      <h1 className="text-primary mb-2 text-2xl font-semibold">
        <Link href={"/teams"}>teams</Link> / {extendedTeam.team.name}
      </h1>

      <section className="mb-6 flex flex-wrap gap-6">
        {subTeams.map((team) => (
          <Team
            {...team}
            owner={
              extendedTeam?.team.users.find(({ userId }) => user.id === userId)
                ?.role === "owner"
            }
            key={team.id}
          />
        ))}
      </section>

      <section className="flex flex-col gap-2">
        {extendedTeam?.team.users.map(({ user, role, active, inviteToken }) => (
          <User
            {...user}
            role={role}
            active={active}
            token={inviteToken}
            key={user.id}
          />
        ))}
      </section>
    </main>
  );
}
