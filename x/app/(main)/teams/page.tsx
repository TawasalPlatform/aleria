import { Team } from "@/app/(main)/teams/team";
import { getMe } from "@/app/actions";
import { db, usersToTeams } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function Teams() {
  const user = await getMe();

  const teams = await db.query.usersToTeams.findMany({
    where: eq(usersToTeams.userId, user.id),
    with: {
      team: {
        with: {
          users: { with: { user: true, team: true } },
        },
      },
    },
  });

  return (
    <main className="grow px-4 md:container md:px-5">
      <h1 className="text-primary mb-2 text-2xl font-semibold">teams</h1>

      <section className="flex flex-wrap gap-6">
        {teams.length < 1 ? (
          <h2>create or join a team</h2>
        ) : (
          teams.map(({ team, role }) => (
            <Team {...team} owner={role === "owner"} key={team.id} />
          ))
        )}
      </section>
    </main>
  );
}
