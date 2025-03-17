"use client";

import { deleteFromTeam, editTeamName } from "@/app/(main)/teams/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

import { Input } from "@/components/ui/input";
import { copyToClipboard } from "@/lib/utils";
import { User } from "@aleria/db";
import { ChevronRight, Info, User2, UserPlus2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

export const TeamCard = ({
  id,
  name,
  members,
  userId,
}: {
  id: string;
  name: string | null;
  members: User[] | undefined;
  userId: string;
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const handleEditName = (e: any) => {
    e.preventDefault();

    setIsEditing(true);
  };

  const handleSaveName = (
    e: React.FocusEvent<HTMLInputElement>,
    teamId: string,
  ) => {
    e.preventDefault();

    setIsEditing(false);
    if (e.target.value) {
      editTeamName(teamId, e.target.value);
    }
  };

  const handleCopyClick = (id: string) => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/teams/${id}/join`;
    copyToClipboard(joinLink);
    toast.success("Team invite link copied!");
  };

  return (
    <Card className="bg-background border-border/50 py-4 pl-4 pr-0" key={id}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <HoverCard>
              <HoverCardTrigger asChild>
                <Info size={20} className="text-primary cursor-pointer" />
              </HoverCardTrigger>
              <HoverCardContent side="right" className="w-80">
                <div className="flex justify-between space-x-4">
                  <div className="w-full space-y-1">
                    <h4 className="text-sm font-semibold">Team members:</h4>
                    {members?.map((member) => (
                      <div
                        className="flex w-full cursor-pointer items-center justify-between"
                        key={member.email}
                      >
                        <p className="flex items-center gap-1 text-sm">
                          <User2 size={16} /> {member.email}
                        </p>
                        {member.id !== userId && (
                          <X
                            size={16}
                            className="hover:text-destructive transition-all"
                            onClick={() => deleteFromTeam(id, member.id)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>

            <button onDoubleClick={handleEditName} className="text-lg">
              {isEditing ? (
                <Input
                  defaultValue={name || ""}
                  autoFocus
                  className="border-none bg-transparent focus-visible:ring-0"
                  onBlur={(e) => handleSaveName(e, id)}
                />
              ) : (
                <p>{name}</p>
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => handleCopyClick(id)}>
            <UserPlus2 size={16} className="md:mr-2" />
            <span className="hidden md:block">Invite</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-background hover:text-primary text-muted-foreground/50 rounded-full"
          >
            <Link href={`/teams/${id}`}>
              <ChevronRight size={20} />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
};
