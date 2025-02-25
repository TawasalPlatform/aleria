"use client";

import { deleteFromTeam } from "@/app/(main)/teams/actions";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/i18n/provider";
import { X } from "lucide-react";

export const TeamCard = ({
  team,
  userId,
  subscription,
}: {
  team: any;
  userId: string;
  subscription: any;
}) => {
  const t = useTranslations();
  const isOwner = userId === team.ownerId;

  return (
    <div>
      <h1 className="flex justify-between font-semibold md:text-2xl">
        <p>
          {t.team} <span className="text-primary">{team?.name}</span>
        </p>
        <p>
          <span className="text-primary">{subscription?.planId}</span>
        </p>
      </h1>

      {team.users && (
        <p className="text-muted-foreground text-sm">
          {team.users?.length} {t.users} of {subscription?.quantity} {t.seats}
        </p>
      )}

      <Separator className="bg-muted my-4" />

      <div className="w-full items-center">
        {team?.users && (
          <div className="flex flex-col gap-3">
            {team?.users?.map((member: any) => (
              <div
                className="aria-selected:bg-background flex w-full cursor-pointer items-center justify-between"
                key={member.email}
              >
                <p className="flex items-center gap-1">{member.email}</p>

                {member.id !== userId && isOwner && (
                  <div className="flex items-center gap-1">
                    {!member.active && (
                      <p className="text-orange-500">invited</p>
                    )}

                    <Alert
                      btn={
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                        >
                          <X
                            size={20}
                            className="hover:text-destructive text-muted-foreground/50 transition-all"
                          />
                        </Button>
                      }
                      title={`delete ${member.email} from team?`}
                      onAccept={async () =>
                        await deleteFromTeam(team?.id, member?.id)
                      }
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
