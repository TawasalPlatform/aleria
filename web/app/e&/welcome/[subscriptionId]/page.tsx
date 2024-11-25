import { Form } from "@/app/e&/welcome/[subscriptionId]/form";
import { db, subscriptions } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function EtisalatWelcome({
  params,
}: {
  params: { subscriptionId: string };
}) {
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
    <main className="m-auto flex h-screen flex-col justify-center px-5 pt-10 text-center md:container md:max-w-lg">
      <h1 className="mb-4 text-3xl font-semibold">
        welcome to <span className="text-primary">aleria</span>
        <br />
        with <span className="text-red-500">e&</span> subscription
      </h1>

      <Form email={sub.email} subscription={sub} />
    </main>
  );
}
