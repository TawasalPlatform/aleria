import { getTeamsList } from "@/app/(main)/me/teams/actions";
import { TeamsList } from "@/app/(main)/me/teams/teams-list";
import { getMe } from "@/app/actions";

export default async function Teams() {
  const user = await getMe();

  const teams = await getTeamsList(user.id);

  return (
    <main className="flex flex-col gap-2 px-4 pt-12 md:container">
      <TeamsList teams={teams} userId={user.id} />
    </main>
  );
}
