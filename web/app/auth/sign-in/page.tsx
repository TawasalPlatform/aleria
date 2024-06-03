import { signIn } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";

export default function Login() {
  return (
    <AuthForm
      authAction={signIn}
      title={"Login into Aleria"}
      actionTitle={"Sign In with Email"}
      secondaryAction={"Don't have an account? Sign up"}
      secondaryLink={"sign-up"}
      passwordProtected
    />
  );
}
