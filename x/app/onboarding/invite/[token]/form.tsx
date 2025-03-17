"use client";
import { join } from "@/app/onboarding/invite/[token]/actions";
import { SecretInput } from "@/components/secret-input";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User } from "@aleria/db";
import { useFormState } from "react-dom";

export default function Form({ user }: { user: User }) {
  const [formState, auth] = useFormState(join as any, {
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
            placeholder="name@example.com"
            type="email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            disabled
            defaultValue={user.email}
          />
          <Label className="sr-only" htmlFor="password">
            Password
          </Label>
          <SecretInput
            name="password"
            id="password"
            placeholder="new password"
            autoCapitalize="none"
            autoCorrect="off"
            required
          />
          <input hidden name="email" value={user.email} />
        </div>
        <SubmitButton>join</SubmitButton>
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
    </form>
  );
}
