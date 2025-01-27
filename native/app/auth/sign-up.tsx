import AuthForm from "@/components/auth/form";
import { useTranslations } from "@/lib/i18n/provider";
import { signUp } from "@/lib/session/actions";
import { router } from "expo-router";

export default function SignUp() {
  const t = useTranslations();
  return (
    <AuthForm
      authAction={signUp}
      title={t.signupTitle}
      actionTitle={t.signupActionTitle}
      secondaryTitle={t.signupSecondaryTitle}
      secondaryAction={() => router.replace("/auth/sign-in")}
    />
  );
}
