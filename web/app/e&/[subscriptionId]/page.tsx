import { getTeamsList } from "@/app/(main)/teams/actions";
import { getMe } from "@/app/actions";
import { Form } from "@/app/e&/[subscriptionId]/form";
import { db, subscriptions } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function EtisalatSubsriptions({
  params,
}: {
  params: { subscriptionId: string };
}) {
  const user = await getMe();

  const sub = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.id, params.subscriptionId),
  });

  if (!sub || sub.teamId) {
    return (
      <main className="flex h-screen flex-col items-center justify-center gap-2 px-5 pt-12 font-mono text-lg md:container">
        subscription is not valid or already used
      </main>
    );
  }

  const teams = await getTeamsList(user.id);
  const ownedTeams = teams?.filter(({ ownerId }) => ownerId === user.id);

  return (
    <main className="m-auto flex min-h-screen flex-col justify-center px-5 pt-10 text-center md:container md:max-w-lg">
      <h1 className="mb-4 text-3xl font-semibold">
        {teams?.length === 0 ? <>create new team</> : <>choose team</>}
        <br />
        for <span className="text-red-500">e&</span> subscription
      </h1>

      <Form
        teams={ownedTeams}
        user={user}
        subscriptionId={params.subscriptionId}
      />
    </main>
  );
}
