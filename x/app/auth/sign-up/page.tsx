import { signUp } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";

export default function SignUp() {
  return (
    <AuthForm
      authAction={signUp}
      title="aleria x"
      actionTitle="sign up with email"
      secondaryAction="have an account? sign in"
      secondaryLink="sign-in"
    />
  );
}
