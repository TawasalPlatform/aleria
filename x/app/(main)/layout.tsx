import { PropsWithChildren } from "react";

import { getMe } from "@/app/actions";
import { Header } from "@/components/header";
import { db, usersToTeams } from "@aleria/db";
import { eq } from "drizzle-orm";

export default async function MainLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const teams = await db.query.usersToTeams.findMany({
    where: eq(usersToTeams.userId, user.id),
    with: {
      team: {
        with: {
          users: { with: { user: true, team: true } },
        },
      },
    },
  });

  return (
    <div className="bg-background flex min-h-screen flex-col justify-between px-0 pt-10">
      <Header user={user} teams={teams.map(({ team }) => team)} />
      {children}
    </div>
  );
}
