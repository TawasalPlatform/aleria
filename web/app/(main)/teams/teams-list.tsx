"use client";

import { HeaderTitle } from "@/components/header-title";
import { useTranslations } from "@/i18n/provider";
import { ExtendedTeam } from "@aleria/db";
import { TeamCard } from "./team-card";

export const TeamsList = ({
  teams,
  userId,
}: {
  teams: ExtendedTeam[] | undefined;
  userId: string;
}) => {
  const ownedTeams = teams?.filter(({ ownerId }) => ownerId === userId);
  const joinedTeams = teams?.filter(({ ownerId }) => ownerId !== userId);
  const t = useTranslations();

  return (
    <>
      <HeaderTitle
        paths={[
          {
            title: t.joinedTeams,
          },
        ]}
      />
      <div className="grid gap-6 md:grid-cols-3">
        {joinedTeams?.length === 0 && (
          <p className="text-muted-foreground">{t.noJoinedTeams}</p>
        )}
        {joinedTeams?.map((team) => {
          return <TeamCard key={team.id} userId={userId} team={team} />;
        })}
      </div>

      <HeaderTitle
        paths={[
          {
            title: t["owned teams"],
          },
        ]}
      />
      <div className="grid gap-6 md:grid-cols-3">
        {ownedTeams?.map((team) => {
          return <TeamCard key={team.id} team={team} userId={userId} />;
        })}
      </div>
    </>
  );
};
