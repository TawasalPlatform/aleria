"use client";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { copyToClipboard } from "@/lib/utils";
import isValidEmail from "is-valid-email";
import { uniq } from "lodash";
import { CheckIcon, ChevronRight, UserPlus2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { completeOnboarding } from "./actions";

export function TeamForm({
  team,
  subscription,
}: {
  team?: any;
  subscription: any;
}) {
  const [emails, setEmails] = useState<string[]>([]);
  const t = useTranslations();
  const [copied, setCopied] = useState<boolean>(false);
  const params = useSearchParams();
  const skippable = params.get("skippable") === "true";

  const handleCopyClick = () => {
    const port = window.location.port ? `:${window.location.port}` : "";
    const joinLink = `${window.location.protocol}//${window.location.hostname}${port}/onboarding/join/${team.inviteToken}`;
    copyToClipboard(joinLink);
    setCopied(true);
  };

  const { users } = team;
  const seatsAvailable = subscription?.quantity - users.length;

  return (
    <section className="container flex flex-col pt-6 md:px-5">
      <header className="mb-2 flex gap-2">
        <h1 className="mb-1 text-2xl font-semibold">
          {emails.length > seatsAvailable
            ? "you have total " + seatsAvailable
            : seatsAvailable - emails.length}{" "}
          {t.seatsAvailable}
        </h1>

        <Button
          size="sm"
          type="button"
          onClick={handleCopyClick}
          variant="ghost"
          className="hover:bg-muted/50 rounded-full text-blue-500 hover:text-blue-500"
        >
          {copied ? (
            <CheckIcon size={18} className="mr-1" />
          ) : (
            <UserPlus2 size={18} className="mr-1" />
          )}
          {copied ? t.copied : t.copyInviteLink}
        </Button>
      </header>

      <form
        action={completeOnboarding}
        className="flex flex-col gap-4 sm:flex-row"
      >
        <input type="hidden" name="teamId" value={team?.id} />
        <input type="hidden" name="emails" value={emails} />

        <div className="-ml-3 flex basis-1/2 flex-col md:basis-2/5">
          <AutoTextarea
            className="mb-4"
            rows={seatsAvailable}
            placeholder="enter new emails of your team, separated by new line"
            onChange={(e) => {
              const list = e.target.value.split("\n");
              const filtered = list.filter((email) => isValidEmail(email));

              setEmails(uniq(filtered));
            }}
          />

          <div className="mb-4 flex flex-wrap justify-center">
            {emails.length > 0 && (
              <SubmitButton
                className="rounded-full"
                type="submit"
                variant="default"
                disabled={emails.length > seatsAvailable}
              >
                {t.inviteToTeam} {emails.length} {t.members}
                <ChevronRight size={20} />
              </SubmitButton>
            )}

            {skippable && emails.length === 0 && (
              <Button
                asChild
                variant="ghost"
                className="flex items-center gap-1 self-center rounded-full"
              >
                <Link href="/feed">
                  {t.inviteLater}
                  <ChevronRight size={20} />
                </Link>
              </Button>
            )}
          </div>
        </div>
        <div className="basis-1/2 md:basis-3/5">
          <div className="mb-2">
            {emails?.map((email: string, index: number) => (
              <div
                key={index}
                className="text-primary group mb-2 mr-2 inline-block items-center"
              >
                <Button
                  type="button"
                  variant="outline"
                  className="text-foreground gap-1"
                  size="sm"
                >
                  {email}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
