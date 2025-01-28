"use client";

import { changePassword } from "@/app/auth/actions";
import { SecretInput } from "@/components/secret-input";
import { SubmitButton } from "@/components/submit-button";
import { useTranslations } from "@/i18n/provider";
import { useFormState } from "react-dom";

export default function PasswordSettings() {
  const t = useTranslations();
  const [formState, change] = useFormState(changePassword, {
    status: "",
    message: "",
  });

  return (
    <section className="flex flex-1 flex-col justify-center gap-3 self-center">
      <h6 className="text-center text-2xl font-semibold tracking-tight md:block">
        {t.changePassword}
      </h6>
      <form action={change} className="flexmax-w-96 flex space-y-2 self-center">
        <div className="grid gap-3">
          <div className="grid gap-2">
            <SecretInput
              name="new-password"
              id="new-password"
              placeholder={t.newPassword}
              autoCapitalize="none"
              autoCorrect="off"
              className="w-72"
            />
          </div>
          <SubmitButton>{t.save}</SubmitButton>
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
    </section>
  );
}
