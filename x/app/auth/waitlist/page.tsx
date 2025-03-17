import { signOut } from "@/app/auth/actions";
import { auth } from "@/auth";
import { SubmitButton } from "@/components/submit-button";
import { redirect } from "next/navigation";

export default async function Waitlist() {
  const { user } = await auth();

  if (!user) {
    redirect("/auth/sign-in");
  }

  return (
    <form className="w-full lg:p-8">
      <div className="mx-auto flex w-full max-w-[450px] flex-col justify-center">
        <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight">
          we added <span className="text-primary">{user?.email}</span> in
          waitlist
        </h1>
        <p className="mb-4 text-center">
          expect email with invitation in few days
        </p>
        <SubmitButton formAction={signOut} variant="link">
          logout
        </SubmitButton>
      </div>
    </form>
  );
}
