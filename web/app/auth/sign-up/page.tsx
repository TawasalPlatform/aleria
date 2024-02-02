import { signUpUser } from "@/app/actions";
import { AuthForm } from "@/app/auth/AuthForm";

export default function SignUpPage() {
  return (
    <AuthForm
      authAction={signUpUser}
      title={"Sign Up into Aleria"}
      actionTitle={"Sign Up with Email"}
      secondaryAction={"Already have an account? Sign in"}
      secondaryLink={"sign-in"}
    />
  );
}
