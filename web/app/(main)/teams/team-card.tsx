import { deleteFromTeam } from "@/app/(main)/teams/actions";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import { ExtendedTeam } from "@aleria/db";
import { CheckIcon, UserPlus2, X } from "lucide-react";
import { useState } from "react";

export const TeamCard = ({
  team,
  userId,
}: {
  team: ExtendedTeam;
  userId: string;
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const t = useTranslations();

  const handleCopyClick = () => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/onboarding/join/${team.inviteToken}`;
    copyToClipboard(joinLink);
    setCopied(true);
  };
  const inviteAvailable =
    Number(team.members?.length) < Number(team.sub?.quantity);

  return (
    <div>
      <h1 className="flex justify-between font-semibold md:text-xl">
        <p>
          {t.team} <span className="text-primary">{team?.name}</span>
        </p>
        <p>
          <span className="text-primary">{team?.sub?.planId}</span> {t.plan}
        </p>
      </h1>

      <div className="-mr-3 flex items-center justify-between gap-2 align-middle">
        {team.members && (
          <p className="text-muted-foreground text-sm">
            {team.members?.length} of {team.sub?.quantity} {t.members}
          </p>
        )}

        <Button
          size="sm"
          onClick={handleCopyClick}
          variant="ghost"
          className="hover:bg-muted/50 rounded-full text-blue-500 hover:text-blue-500"
          disabled={!inviteAvailable}
        >
          {copied ? (
            <CheckIcon size={16} className="md:mr-2" />
          ) : (
            <UserPlus2 size={16} className="md:mr-2" />
          )}
          <span className="hidden md:block">
            {copied ? t.copied : t.invite}
          </span>
        </Button>
      </div>

      <div className="w-full items-center">
        {team?.members && (
          <div className="flex flex-col gap-3">
            <div className="scrollbar-hide flex flex-col gap-3 overflow-y-scroll">
              {team?.members?.map((member) => (
                <div
                  className="aria-selected:bg-background flex w-full cursor-pointer items-center justify-between"
                  key={member.email}
                >
                  <p className="flex items-center gap-1">{member.email}</p>

                  {member.id !== userId && userId === team?.ownerId && (
                    <X
                      size={16}
                      className="hover:text-destructive transition-all"
                      onClick={() => deleteFromTeam(team?.id, member?.id)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
