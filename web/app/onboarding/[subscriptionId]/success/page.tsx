import { db, subscriptions, teams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { TeamForm } from "./form";

export default async function SubscriptionSuccess({
  params,
}: {
  params: { subscriptionId: string };
}) {
  const sub = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.id, params.subscriptionId),
  });

  if (!sub?.teamId) {
    return (
      <main className="flex h-screen flex-col items-center justify-center gap-2 px-5 pt-12 font-mono text-lg md:container">
        subscription is not valid
      </main>
    );
  }

  const team = await db.query.teams.findFirst({
    where: eq(teams.id, sub.teamId),
  });

  return (
    <main className="flex h-screen flex-col items-center justify-center gap-2 px-5 pt-12 text-lg md:container">
      <TeamForm sub={sub} team={team} />
    </main>
  );
}
