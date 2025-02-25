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
  const t = useTranslations();

  return (
    <section>
      <HeaderTitle
        paths={[
          {
            title: t.yourTeams,
          },
        ]}
      />

      <div className="grid gap-12 md:grid-cols-3">
        {teams?.map((team) => {
          return <TeamCard key={team.id} team={team} userId={userId} />;
        })}
      </div>
    </section>
  );
};
