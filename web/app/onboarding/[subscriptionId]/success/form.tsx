"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "@/i18n/provider";
import { Subscription, Team } from "@aleria/db";
import { ChevronRight, X } from "lucide-react";
import Link from "next/link";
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

  return (
    <form action={completeOnboarding} className="flex flex-col">
      <h1 className="mb-2 text-center text-3xl font-semibold">
        {t.subscription} <span className="text-primary">{sub.planId}</span>{" "}
        {t.forTeam} <span className="text-primary">{team?.name}</span>
        <br />
        {t.successfullyActivated}{" "}
      </h1>

      <Label className="text-foreground/50 self-center">
        {emails?.length + 1} of {sub?.quantity} {t.members}
      </Label>

      <Label className="text-foreground/50 self-center">
        {emails?.length + 1} of {sub?.quantity} {t.members}
      </Label>

      <div className="mb-4 w-full max-w-md">
        <div className="flex gap-2">
          <Input
            type="email"
            value={newEmail}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="add email, 1 of 3 left FIXME"
            className="flex-1"
          />
          <input type="hidden" name="teamId" value={team?.id} />
          <input type="hidden" name="emails" value={emails} />
          <Button
            size="icon"
            type="button"
            variant="ghost-primary"
            disabled={newEmail?.length === 0 || emails.length >= sub.quantity}
            onClick={() => {
              if (newEmail !== sub.email && !emails.includes(newEmail)) {
                setEmails([...emails, newEmail]);
                setEmail("");
              }
            }}
          >
            <ChevronRight size={20} />
          </Button>
        </div>
      </div>

      <div className="mb-2 flex w-full max-w-md flex-col">
        {emails?.map((email: string, index: number) => (
          <div key={index} className="text-primary group flex items-center">
            <Button
              type="button"
              variant="ghost-primary"
              size="sm"
              className="gap-1"
            >
              {email}

              {email !== sub.email && (
                <X
                  className="hover:text-destructive invisible group-hover:visible"
                  size={18}
                  onClick={() => removeEmail(email)}
                />
              )}
            </Button>
          </div>
        ))}
      </div>

      <div className="mb-4 flex w-full max-w-md flex-wrap justify-center">
        <Button
          className="w-full"
          type="submit"
          variant="default"
          disabled={newEmail?.length === 0 || emails.length + 1 >= sub.quantity}
        >
          {t.inviteToTeam} {emails.length} {t.members}
          <ChevronRight size={20} />
        </Button>
      </div>

      <Button className="w-full" asChild variant="ghost-primary">
        <Link href="/feed">
          {t.skipForNow} <ChevronRight size={20} />
        </Link>
      </Button>
    </form>
  );
}
