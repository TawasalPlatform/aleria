import TeamButtons from "@/app/(main)/teams/team-buttons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { db, ExtendedTeam, teams } from "@aleria/db";
import { eq } from "drizzle-orm";
import Link from "next/link";

export async function Team({
  users,
  owner,
  id,
  name,
}: ExtendedTeam & { owner?: boolean }) {
  const subTeams = await db.query.teams.findMany({
    where: eq(teams.parentTeamId, id),
    with: {
      users: { with: { user: true, team: true } },
    },
  });

  return (
    <div className={cn("group h-max max-w-96 grow basis-60")}>
      <div className="flex h-10 items-center justify-between">
        <Link
          href={`/teams/${id}`}
          className="group-hover:text-primary font-semibold"
        >
          {name}
        </Link>
        {owner && <TeamButtons />}
      </div>
      <div className="bg-muted/50 min-h-32 rounded-xl p-3 md:-ml-3">
        <div className="space-y-2">
          {users.map(({ user: { email, name }, role, active }) => (
            <div
              className={cn(!active && "text-muted-foreground/40")}
              key={name + email}
            >
              <p>{name || email}</p>
              <p
                className={cn(
                  "text-muted-foreground/50 text-xs leading-3",
                  !active && "text-muted-foreground/40",
                )}
              >
                {role}
              </p>
            </div>
          ))}
        </div>
        {subTeams.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {subTeams.map(({ id }) => (
              <Badge key={id} variant="secondary">
                {name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
