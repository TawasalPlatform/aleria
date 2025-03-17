import {
  approveUser,
  revokeUser,
} from "@/app/(main)/(internal)/manage/[userId]/actions";

import { SubmitButton } from "@/components/submit-button";
import { getUserById, getUserRoles } from "@aleria/db";

export default async function Appove({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const userId = decodeURIComponent((await params).userId);

  const target = await getUserById(userId);
  const roles = (await getUserRoles(userId)).map(({ role }) => role);

  if (!target) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-primary font-mono text-lg">User doesn't exist</h1>
      </main>
    );
  }

  if (!roles.includes("whitelisted")) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-primary font-mono text-lg">{target.email}</h1>
        <SubmitButton
          formAction={approveUser.bind(null, target)}
          variant="ghost"
          size="lg"
          className="hover:text-primary hover:bg-transparent"
        >
          approve
        </SubmitButton>
      </form>
    );
  }

  return (
    <form className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-primary font-mono text-lg">
        {target.email} approved
      </h1>
      <SubmitButton
        formAction={revokeUser.bind(null, target)}
        variant="ghost"
        size="lg"
        className="hover:bg-transparent hover:text-red-500"
      >
        revoke
      </SubmitButton>
    </form>
  );
}
