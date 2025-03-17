"use client";

import { forgotPassword } from "@/app/auth/actions";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormState } from "react-dom";

export default function Forgot() {
  const [formState, forgot] = useFormState(forgotPassword, {
    status: "",
    message: "",
  });

  return (
    <div className="w-full lg:p-8">
      <div className="mx-auto flex w-full max-w-[350px] flex-col justify-center space-y-3">
        <h1 className="text-center text-2xl font-semibold tracking-tight md:block">
          enter email to reset password
        </h1>
        <form action={forgot}>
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
                minLength={1}
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect="off"
                required
              />
            </div>
            <SubmitButton>reset password</SubmitButton>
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
      </div>
    </div>
  );
}
