"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/i18n/provider";
import { Subscription, Team } from "@aleria/db";
import { ChevronRight, X } from "lucide-react";
import { useState } from "react";
import { completeOnboarding } from "./actions";

export function TeamForm({ team, sub }: { team?: Team; sub: Subscription }) {
  const [newEmail, setEmail] = useState<string>("");
  const [emails, setEmails] = useState<string[]>([]);
  const t = useTranslations();

  const removeEmail = (removedEmail: string) => {
    const filtered = emails.filter((email) => email !== removedEmail);
    setEmails(filtered);
  };

  const isDisabled = emails.length === 0;
  return (
    <form action={completeOnboarding}>
      <h1 className="mb-4 text-center text-3xl font-semibold">
        {t.subscription} <span className="text-primary">{sub.planId}</span>
        <br />
        {t.successfullyActivated}
      </h1>

      <div className="mt-2 flex w-full max-w-md flex-wrap">
        {emails?.map((email: string, index: number) => (
          <div
            key={index}
            className="text-primary group flex items-center justify-between"
          >
            <Button
              type="button"
              variant="ghost-primary"
              size="sm"
              className="gap-2"
            >
              <span>{email}</span>

              {email !== sub.email && (
                <X
                  className="invisible group-hover:visible"
                  size={18}
                  onClick={() => removeEmail(email)}
                />
              )}
            </Button>
          </div>
        ))}
      </div>

      <div className="w-full max-w-md">
        <div className="flex gap-2">
          <Input
            type="email"
            value={newEmail}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="add email"
            className="flex-1"
          />
          <input type="hidden" name="teamId" value={team?.id} />
          <input type="hidden" name="emails" value={emails} />
          <Button
            size="icon"
            type="button"
            variant="ghost"
            disabled={newEmail?.length === 0 || emails.length >= sub.quantity}
            onClick={() => {
              if (newEmail !== sub.email && !emails.includes(newEmail)) {
                setEmails([...emails, newEmail]);
                setEmail("");
              }
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-2 flex w-full max-w-md flex-wrap justify-center">
        <Button
          className="w-full"
          type="submit"
          size="icon"
          variant="default"
          disabled={isDisabled}
        >
          {t.inviteToTeam}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
