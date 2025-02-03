import { signIn } from "@/app/auth/actions";
import { AuthForm } from "@/app/auth/form";
import { cookies } from "next/headers";

export default async function Login() {
  const cookieStore = await cookies();
  console.log("cookies on login", cookieStore.getAll());
  return (
    <AuthForm
      authAction={signIn}
      title="login into aleria"
      actionTitle="sign in with email"
      secondaryAction="don't have an account? sign up"
      secondaryLink="sign-up"
    />
  );
}
