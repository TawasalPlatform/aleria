import { createNewTeam } from "@/app/(main)/teams/actions";
import { subscribeTeam } from "@/app/onboarding/[subscriptionId]/actions";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ExtendedTeam, User } from "@aleria/db";
import { ChevronRight } from "lucide-react";

async function submit(formData: FormData) {
  "use server";

  const userId = formData.get("userId") as string;
  const teamId = formData.get("teamId") as string;
  const newTeamName = formData.get("newTeamName") as string | undefined;
  const subscriptionId = formData.get("subscriptionId") as string;

  if (!teamId && newTeamName) {
    const team = await createNewTeam(userId, newTeamName);
    if (team) {
      await subscribeTeam(team.id, subscriptionId);
    }
  }

  await subscribeTeam(teamId, subscriptionId);
}

export function Form({
  teams,
  user,
  subscriptionId,
}: {
  teams?: ExtendedTeam[];
  user: User;
  subscriptionId: string;
}) {
  return (
    <form className="flex flex-col gap-2" action={submit}>
      <input type="hidden" name="userId" value={user.id} />
      <input type="hidden" name="subscriptionId" value={subscriptionId} />

      <RadioGroup name="teamId" required className="mb-4 overflow-y-auto p-1">
        {teams?.map(({ id, name }) => {
          return (
            <div
              key={id}
              className="has-[input:checked]:ring-primary flex items-center space-x-2 rounded-sm border px-4 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2"
            >
              <RadioGroupItem className="text-2xl" value={id} id={id} />
              <Label
                htmlFor={id}
                className="w-full py-4 text-xl font-normal hover:cursor-pointer"
              >
                {name}
              </Label>
            </div>
          );
        })}
      </RadioGroup>

      <div className="bg-background flex flex-col justify-between gap-2">
        {teams?.length === 0 && (
          <Input
            type="text"
            placeholder="enter new team name"
            name="newTeamName"
            autoFocus={teams?.length === 0}
            className="h-12 px-4 py-4 md:text-lg"
            required={teams?.length === 0}
          />
        )}
        <SubmitButton className="w-full">
          {teams?.length === 0 ? <>create new team</> : <>choose team</>}
          <ChevronRight className="ml-1" size={18} />
        </SubmitButton>
      </div>
    </form>
  );
}
