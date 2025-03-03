import AuthForm from "@/components/auth/form";
import { useTranslations } from "@/lib/i18n/provider";
import { signIn } from "@/lib/session/actions";
import { router } from "expo-router";

export default function SignIn() {
  const t = useTranslations();

  return (
    <AuthForm
      authAction={signIn}
      title={t.loginTitle}
      actionTitle={t.loginActionTitle}
      secondaryTitle={t.loginSecondaryTitle}
      secondaryAction={() => router.replace("/auth/sign-up")}
    />
  );
}
