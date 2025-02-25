import { createNewTeam } from "@/app/(main)/teams/actions";
import { subscribeTeam } from "@/app/onboarding/[subscriptionId]/actions";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { User } from "@aleria/db";
import { ChevronRight } from "lucide-react";

async function submit(formData: FormData) {
  "use server";
  const newTeamName = formData.get("newTeamName") as string | undefined;
  const subscriptionId = formData.get("subscriptionId") as string;

  if (newTeamName) {
    const team = await createNewTeam(newTeamName);

    if (team) {
      await subscribeTeam(team.id, subscriptionId);
    }
  }
}

export function Form({
  user,
  subscriptionId,
}: {
  user: User;
  subscriptionId: string;
}) {
  return (
    <form className="flex flex-col gap-2" action={submit}>
      <input type="hidden" name="userId" value={user.id} />
      <input type="hidden" name="subscriptionId" value={subscriptionId} />

      <div className="bg-background flex flex-col justify-between gap-2">
        <Input
          type="text"
          placeholder="enter new team name"
          name="newTeamName"
          autoFocus
          className="h-12 px-4 py-4 md:text-lg"
          required
        />
        <SubmitButton className="w-full">
          create new team
          <ChevronRight className="ml-1" size={18} />
        </SubmitButton>
      </div>
    </form>
  );
}
