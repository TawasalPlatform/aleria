import { getMe } from "@/app/actions";
import { Form } from "@/app/onboarding/[subscriptionId]/form";
import { db, subscriptions } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function EtisalatSubscriptions({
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

  return (
    <main className="m-auto flex min-h-screen flex-col justify-center px-5 text-center md:container md:max-w-lg">
      <h1 className="mb-2 text-2xl font-semibold">create new team</h1>

      <Form user={user} subscriptionId={params.subscriptionId} />
    </main>
  );
}
