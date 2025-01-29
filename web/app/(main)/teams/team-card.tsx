import { deleteFromTeam } from "@/app/(main)/teams/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useTranslations } from "@/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import { ExtendedTeam } from "@aleria/db";
import { CheckIcon, User2, UserPlus2, X } from "lucide-react";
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
    Number(team.members?.length) - 1 < Number(team.sub?.quantity);

  return (
    <Card className="bg-background">
      <CardHeader>
        <CardTitle className="flex justify-between md:text-2xl">
          {team?.name}
          <p>
            {t.plan} <span className="text-primary">{team?.sub?.planId}</span>
          </p>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid w-full items-center">
          {team?.members && (
            <div className="flex flex-col gap-3">
              <Label htmlFor="framework">
                {t.members} {team.members?.length - 1}/
                <span className="text-primary">{team.sub?.quantity}</span>
              </Label>
              <div className="scrollbar-hide flex h-40 flex-col gap-3 overflow-y-scroll">
                {team?.members?.map((member) => (
                  <div
                    className="aria-selected:bg-background flex w-full cursor-pointer items-center justify-between"
                    key={member.email}
                  >
                    <p className="flex items-center gap-1 text-sm">
                      <User2 size={16} /> {member.email}
                    </p>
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
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          size="sm"
          onClick={handleCopyClick}
          variant={copied ? "outline" : "default"}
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
      </CardFooter>
    </Card>
  );
};
