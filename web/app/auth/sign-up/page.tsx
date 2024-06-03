import { signUp } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";

export default function SignUp() {
  return (
    <AuthForm
      authAction={signUp}
      title={"Sign Up to Aleria"}
      actionTitle={"Sign Up with Email"}
      secondaryAction={"Already have an account? Sign in"}
      secondaryLink={"sign-in"}
      passwordProtected
    />
  );
}
