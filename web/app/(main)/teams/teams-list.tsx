"use client";

import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";
import { ExtendedTeam } from "@aleria/db";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export const TeamsList = ({ teams }: { teams: ExtendedTeam[] | undefined }) => {
  const t = useTranslations();

  return (
    <section>
      <div className="grid gap-12 md:grid-cols-3">
        {teams?.map((team) => {
          return (
            <div key={team.id}>
              <Link
                href={`/teams/${team.id}`}
                className="flex items-center justify-between font-semibold md:text-2xl"
              >
                <p>
                  {t.team} <span className="text-primary">{team?.name}</span>
                </p>

                <ChevronRight size={24} className="text-primary" />
              </Link>

              <Separator className="bg-muted my-4" />
            </div>
          );
        })}
      </div>
    </section>
  );
};
