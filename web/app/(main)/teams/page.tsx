import { api } from "@/api-client";
import { Subscriptions } from "@/app/(main)/teams/subscriptions";
import { TeamsList } from "@/app/(main)/teams/teams-list";
import { getMe } from "@/app/actions";
import { getUserTeams } from "@aleria/db";

export default async function Teams() {
  const user = await getMe();
  const teams = await getUserTeams(user.id);
  const subscriptions = await (
    await api().users[":email"].subscriptions.$get({
      param: { email: user.email },
    })
  ).json();

  const notActivatedSubscriptions = subscriptions.filter((sub) => !sub.teamId);

  return (
    <main className="flex flex-col gap-6 md:container md:px-4">
      {notActivatedSubscriptions.length > 0 && (
        <Subscriptions subscriptions={notActivatedSubscriptions} />
      )}

      <TeamsList teams={teams} />
    </main>
  );
}
