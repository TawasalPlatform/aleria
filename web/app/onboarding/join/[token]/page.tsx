import { EtisalatAuthForm } from "@/app/onboarding/welcome/[subscriptionId]/form";
import { db, subscriptions, teams } from "@aleria/db";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export default async function Join({ params }: { params: { token: string } }) {
  const team = await db.query.teams.findFirst({
    where: eq(teams.inviteToken, params.token),
  });

  if (!team) {
    redirect("/auth/sign-up");
  }

  const sub = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.teamId, team.id),
  });

  if (sub) {
    return (
      <main className="m-auto flex h-screen flex-col justify-center px-5 text-center md:container md:max-w-lg">
        <h1 className="mb-4 text-3xl font-semibold">
          welcome to <span className="text-primary">aleria</span>
          <br />
          with subscription
        </h1>
        <EtisalatAuthForm subscription={sub} teamId={team.id} />
      </main>
    );
  }
}
