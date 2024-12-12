import AuthForm from "@/components/auth/form";
import { signUp } from "@/lib/session/actions";
import { router } from "expo-router";

export default function SignUp() {
  return (
    <AuthForm
      authAction={signUp}
      title="sign up to aleria"
      actionTitle="sign up with email"
      secondaryTitle="have an account? sign in"
      secondaryAction={() => router.replace("/auth/sign-in")}
    />
  );
}
