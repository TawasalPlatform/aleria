"use client";

import { etisalatAuth } from "@/app/onboarding/welcome/[subscriptionId]/actions";
import { SecretInput } from "@/components/secret-input";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslations } from "@/i18n/provider";
import { Subscription } from "@aleria/db";
import { useFormState } from "react-dom";

export function EtisalatAuthForm({
  email,
  subscription,
  teamId,
}: {
  subscription: Subscription;
  email?: string;
  teamId?: string;
}) {
  const [formState, auth] = useFormState(etisalatAuth as any, {
    status: "",
    message: "",
  });
  const t = useTranslations();

  return (
    <form action={auth}>
      <div className="grid gap-3">
        <div className="grid gap-2">
          <Label className="sr-only" htmlFor="email">
            email
          </Label>
          <Input
            name="email"
            id="email"
            placeholder="email"
            defaultValue={email}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            required
            disabled={!!email}
          />
          <>
            <Label className="sr-only" htmlFor="password">
              {t.password}
            </Label>
            <SecretInput
              name="password"
              id="password"
              placeholder="set password"
              autoCapitalize="none"
              autoCorrect="off"
              required
            />
          </>
        </div>
        <SubmitButton>{email ? t.me : t.joinTeam}</SubmitButton>
        {formState?.status === "error" && (
          <p className="text-destructive mx-auto text-center">
            {formState?.message}
          </p>
        )}
        {formState?.status === "success" && (
          <p className="text-primary mx-auto text-center">
            {formState?.message}
          </p>
        )}
      </div>
      <input type="hidden" name="subscriptionId" value={subscription.id} />
      <input type="hidden" name="email" value={email} />
      {teamId && <input type="hidden" name="teamId" value={teamId} />}
    </form>
  );
}
