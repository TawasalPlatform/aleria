import { TeamsList } from "@/app/(main)/teams/teams-list";
import { getMe } from "@/app/actions";
import { getUserTeams } from "@aleria/db";

export default async function Teams() {
  const user = await getMe();

  const teams = await getUserTeams(user.id);

  return (
    <main className="flex flex-col gap-2 md:container md:px-4">
      <TeamsList teams={teams} userId={user.id} />
    </main>
  );
}
