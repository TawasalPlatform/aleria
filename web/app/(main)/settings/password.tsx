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
    <section>
      <h6 className="mb-2 text-lg">{t.settings.changePassword}</h6>
      <form action={change} className="max-w-96 space-y-2">
        <SecretInput
          name="password"
          id="password"
          placeholder={t.settings.currentPassword}
          autoCapitalize="none"
          autoCorrect="off"
        />
        <SecretInput
          name="new-password"
          id="new-password"
          placeholder={t.settings.newPassword}
          autoCapitalize="none"
          autoCorrect="off"
        />
        <SubmitButton>{t.settings.save}</SubmitButton>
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
      </form>
    </section>
  );
}
