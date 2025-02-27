import {
  approveUser,
  reactivateSubscription,
  revokeSubscription,
} from "@/app/(main)/(internal)/manage/[userId]/actions";

import { SubmitButton } from "@/components/submit-button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { getSubByOwner, getUserById } from "@aleria/db";

export default async function Appove({
  params,
}: {
  params: { userId: string };
}) {
  const userId = decodeURIComponent(params.userId);

  const target = await getUserById(userId);
  const targetSub = await getSubByOwner(target?.email);

  if (!target) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-primary font-mono text-lg">User doesn't exist</h1>
      </main>
    );
  }

  if (!targetSub) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-primary font-mono text-lg">{target.email}</h1>
        <div className="flex items-center gap-2">
          <RadioGroup name="plan" required className="flex overflow-y-auto p-1">
            <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
              <RadioGroupItem className="text-xl" value="lite" />
              <Label
                htmlFor="lite"
                className="w-full py-1 text-sm font-normal hover:cursor-pointer"
              >
                lite
              </Label>
            </div>
            <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
              <RadioGroupItem className="text-xl" value="pro" />
              <Label
                htmlFor="pro"
                className="w-full py-1 text-sm font-normal hover:cursor-pointer"
              >
                pro
              </Label>
            </div>
            <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
              <RadioGroupItem className="text-xl" value="ultimate" />
              <Label
                htmlFor="ultimate"
                className="w-full py-1 text-sm font-normal hover:cursor-pointer"
              >
                ultimate
              </Label>
            </div>
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="quantity"
              className="w-full py-1 text-sm font-normal hover:cursor-pointer"
            >
              quantity
            </Label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min={1}
              className="w-[60px] rounded-md border bg-transparent px-2 py-1 focus:outline-0"
              required
            />
          </div>
        </div>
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

  if (targetSub.suspended) {
    return (
      <form className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="font-mono text-lg text-red-500">
          subscription {targetSub.planId} with {targetSub.quantity} members
          revoked from owner {target.email}
        </h1>
        <SubmitButton
          formAction={reactivateSubscription.bind(null, targetSub)}
          variant="ghost"
          size="lg"
          className="hover:text-primary hover:bg-transparent"
        >
          reactivate
        </SubmitButton>
      </form>
    );
  }

  return (
    <form className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-primary font-mono text-lg">
        owner {target.email} with subscription {targetSub.planId} and{" "}
        {targetSub.quantity} members approved
      </h1>
      <SubmitButton
        formAction={revokeSubscription.bind(null, targetSub)}
        variant="ghost"
        size="lg"
        className="hover:bg-transparent hover:text-red-500"
      >
        revoke
      </SubmitButton>
    </form>
  );
}
