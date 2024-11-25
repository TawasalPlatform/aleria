"use client";

import { etisalatAuth } from "@/app/e&/welcome/[subscriptionId]/actions";
import { SecretInput } from "@/components/secret-input";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Subscription } from "@aleria/db";
import { useFormState } from "react-dom";

export function Form({
  email,
  subscription,
}: {
  email: string;
  subscription: Subscription;
}) {
  const [formState, auth] = useFormState(etisalatAuth as any, {
    status: "",
    message: "",
  });

  return (
    <form action={auth}>
      <div className="grid gap-3">
        <div className="grid gap-2">
          <Label className="sr-only" htmlFor="email">
            Email
          </Label>
          <Input
            name="email"
            id="email"
            defaultValue={email}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            disabled
          />
          <>
            <Label className="sr-only" htmlFor="password">
              Password
            </Label>
            <SecretInput
              name="password"
              id="password"
              placeholder="password"
              autoCapitalize="none"
              autoCorrect="off"
              required
            />
          </>
        </div>
        <SubmitButton>its me</SubmitButton>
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
      <input hidden name="subscriptionId" value={subscription.id} />
      <input hidden name="email" value={email} />
    </form>
  );
}
