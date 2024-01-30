import { signInWithEmail } from "@/app/actions";
import { AuthForm } from "@/app/auth/AuthForm";

export default function LoginPage() {
  return (
    <AuthForm
      authAction={signInWithEmail}
      title={'Login into Aleria'}
      actionTitle={'Sign In with Email'}
      secondaryAction={'Don\'t have an account? Sign up'}
      secondaryLink={'sign-up'}
    />
  );
}
