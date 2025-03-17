import { signIn } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";

export default async function Login() {
  return (
    <AuthForm
      authAction={signIn}
      title="aleria x"
      actionTitle="sign in with email"
      secondaryAction="don't have an account? sign up"
      secondaryLink="sign-up"
    />
  );
}
