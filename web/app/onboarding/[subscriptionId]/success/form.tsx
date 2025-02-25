"use client";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useTranslations } from "@/i18n/provider";
import { Subscription, Team } from "@aleria/db";
import isValidEmail from "is-valid-email";
import { uniq } from "lodash";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { completeOnboarding } from "./actions";

export function TeamForm({ team, sub }: { team?: Team; sub: Subscription }) {
  const [emails, setEmails] = useState<string[]>([]);
  const t = useTranslations();

  return (
    <>
      <h1 className="mb-2 text-center text-2xl font-semibold">
        {t.subscription} <span className="text-primary">{sub.planId}</span>{" "}
        {t.forTeam} <span className="text-primary">{team?.name}</span>&nbsp;
        {t.successfullyActivated}
      </h1>
      <Label className="text-foreground/50 mb-6 self-center">
        {emails?.length + 1} of {sub?.quantity} {t.members}
      </Label>

      <form
        action={completeOnboarding}
        className="flex w-full flex-col justify-center gap-4 sm:flex-row"
      >
        <div className="flex basis-1/2 flex-col md:basis-1/3">
          <AutoTextarea
            className="mb-2 w-full"
            placeholder="enter emails of your team, separated by new line"
            onChange={(e) => {
              const list = e.target.value.split("\n");
              const filtered = list.filter((email) => isValidEmail(email));

              setEmails(uniq(filtered));
            }}
          />

          <input type="hidden" name="teamId" value={team?.id} />
          <input type="hidden" name="emails" value={emails} />

          <Button className="w-full" asChild variant="ghost-primary">
            <Link href="/feed">
              {t.skipForNow} <ChevronRight size={20} />
            </Link>
          </Button>
        </div>
        <div className="basis-1/2 md:basis-1/3">
          <div className="mb-2 w-full">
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

          <div className="mb-4 flex w-full flex-wrap justify-center">
            {emails.length > 0 && (
              <SubmitButton
                className="w-full"
                type="submit"
                variant="default"
                disabled={emails.length >= sub.quantity}
              >
                {t.inviteToTeam} {emails.length} {t.members}
                <ChevronRight size={20} />
              </SubmitButton>
            )}
          </div>
        </div>
      </form>
    </>
  );
}
