import { api } from "@/api-client";
import { getMe } from "@/app/actions";
import { db, subscriptions } from "@aleria/db";
import { eq } from "drizzle-orm";
import { TeamCard } from "../team-card";
import { TeamForm } from "./form";

export default async function SubscriptionSuccess({
  params,
}: {
  params: { id: string };
}) {
  const user = await getMe();
  const res = await api().teams[":id?"].$get({ param: { id: params.id } });
  const team = await res.json();

  if (!team) {
    return (
      <main className="flex h-screen flex-col items-center justify-center gap-2 px-5 pt-12 font-mono text-lg md:container">
        team non existant
      </main>
    );
  }

  // @ts-expect-error fuck this really
  const isOwner = user.id === team.ownerId;

  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.teamId, params.id),
  });

  return (
    <div className="relative flex h-[calc(100vh-3rem)] w-full max-w-none grid-cols-[1fr,2fr] flex-col md:grid md:gap-10">
      <div className="bg-muted/30 relative flex-col pb-10 md:flex md:h-full md:pl-10">
        <div className="absolute inset-0" />
        <div className="container relative z-20 pt-6">
          <TeamCard team={team} subscription={subscription} userId={user.id} />
        </div>
      </div>

      {isOwner && <TeamForm subscription={subscription} team={team} />}
    </div>
  );
}
