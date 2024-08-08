"use client";

import { createNewTeam } from "@/app/(main)/me/teams/actions";
import { TeamCard } from "@/app/(main)/me/teams/team-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExtendedTeam } from "@aleria/db";
import { Plus, X } from "lucide-react";

export const TeamsList = ({
  teams,
  userId,
}: {
  teams: ExtendedTeam[] | undefined;
  userId: string;
}) => {
  const ownedTeams = teams?.filter(({ ownerId }) => ownerId === userId);
  const joinedTeams = teams?.filter(({ ownerId }) => ownerId !== userId);

  return (
    <>
      <h1 className="mb-4 text-4xl">Teams</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {joinedTeams?.length === 0 && <p>You haven't joined any teams yet</p>}
        {joinedTeams?.map(({ id, name }) => {
          return (
            <Card
              className="bg-background border-border/50 py-4 pl-4 pr-0"
              key={id}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="font-medium">{name}</span>
                    <span className="text-muted-foreground text-sm">
                      {name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hover:bg-background hover:text-destructive text-muted-foreground/50 rounded-full"
                  >
                    <X size={20} />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <h1 className="mb-4 text-4xl">Owned Teams</h1>

      <div className="grid gap-4 md:grid-cols-2">
        {ownedTeams?.map(({ id, name, members }) => {
          return (
            <TeamCard
              id={id}
              name={name}
              members={members}
              key={id}
              userId={userId}
            />
          );
        })}
        <Card className="bg-background border-border/50 py-4 pl-4 pr-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="font-medium">Create new team</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary text-muted-foreground/50 rounded-full"
              onClick={() => createNewTeam(userId, "New team")}
            >
              <Plus size={24} />
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
};
