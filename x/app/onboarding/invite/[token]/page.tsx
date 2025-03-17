import Form from "@/app/onboarding/invite/[token]/form";
import { cn } from "@/lib/utils";
import { db, usersToTeams } from "@aleria/db";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

const aiClassName =
  "bg-muted/50 flex w-max max-w-[90vw] flex-col overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]";

function Message({
  className,
  children,
}: PropsWithChildren & { className?: string }) {
  return (
    <div
      className={cn(
        aiClassName,
        "prose prose-slate dark:prose-invert",
        className,
      )}
    >
      {children}
    </div>
  );
}

export default async function Onboarding(props: {
  params: Promise<{ token: string }>;
}) {
  const params = await props.params;
  const teamUser = await db.query.usersToTeams.findFirst({
    where: and(eq(usersToTeams.inviteToken, params.token)),
    with: { user: true, team: true },
  });

  if (!teamUser || teamUser?.active) {
    redirect("/");
  }

  return (
    <main className="pt-16">
      <section className="px-4 md:container">
        <h1 className="mb-10 text-5xl font-semibold">
          {teamUser.user.name} welcome to{" "}
          <span className="text-primary">aleria x</span>
        </h1>

        <div className="flex w-2/4 flex-col gap-2">
          <Message className="animate-fadeIn animation-delay-500 opacity-0">
            hello, i am aleria, executive ai
          </Message>

          <Message className="animate-fadeIn animation-delay-1000 opacity-0">
            <p>
              welcome to the{" "}
              <span className="text-primary">{teamUser.team.id}</span> team
            </p>
          </Message>

          <Message className="animate-fadeIn animation-delay-1500 opacity-0">
            let&apos;s start:
          </Message>

          <Message className="animate-fadeIn animation-delay-1500 w-80 opacity-0">
            <Form user={teamUser.user} />
          </Message>
        </div>
      </section>
    </main>
  );
}
