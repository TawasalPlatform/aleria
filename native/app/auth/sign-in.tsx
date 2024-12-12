import AuthForm from "@/components/auth/form";
import { signIn } from "@/lib/session/actions";
import { router } from "expo-router";

export default function SignIn() {
  return (
    <AuthForm
      authAction={signIn}
      title="login into aleria"
      actionTitle="sign in with email"
      secondaryTitle="don't have an account? sign up"
      secondaryAction={() => router.replace("/auth/sign-up")}
    />
  );
}
