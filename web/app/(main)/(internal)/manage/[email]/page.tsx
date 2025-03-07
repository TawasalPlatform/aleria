import { api } from "@/api-client";
import {
  approveUser,
  resendEmail,
  revokeSubscription,
} from "@/app/(main)/(internal)/manage/[email]/actions";

import { SubmitButton } from "@/components/submit-button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn, getEmailAbbreviation } from "@/lib/utils";
import {
  getRoleList,
  getUserByEmail,
  getUserRoles,
  Team,
  User,
  UserRoles,
  usersToTeams,
} from "@aleria/db";
import { format } from "date-fns";
import { BadgeDollarSignIcon, Plus, Users2Icon, X } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

async function getUserTeams(userId: string) {
  try {
    const response = await api().users[":userId"].teams.$get({
      param: { userId },
    });
    if (response.ok) {
      const teams = await response.json();

      //fixme this type should become ExtendedTeam its better and in api
      return teams as (Team & {
        users: (typeof usersToTeams.$inferSelect & User)[];
      })[];
    }
  } catch (error) {
    console.error("Failed to fetch teams:", error);
    return null;
  }
}

async function getSubscriptionsByEmail(email: string) {
  try {
    const response = await api().users[":email"].subscriptions.$get({
      param: { email },
    });
    if (response.ok) {
      const subscriptions = await response.json();
      return subscriptions;
    }
  } catch (error) {
    console.error("Failed to fetch subscriptions:", error);
    return null;
  }
}

async function assignRole(formData: FormData) {
  "use server";

  const userId = formData.get("userId") as string;
  const role = formData.get("role") as UserRoles;
  const email = formData.get("email") as string;

  await api().users[":userId"].roles.$post({
    param: { userId },
    json: { role },
  });

  revalidatePath(`/manage/${email}`);
}

async function revokeRole({
  userId,
  role,
  email,
}: {
  userId: string;
  role: UserRoles;
  email: string;
}) {
  "use server";

  await api().users[":userId"].roles.$delete({
    param: { userId },
    json: { role },
  });

  revalidatePath(`/manage/${email}`);
}

async function changeEmail(formData: FormData) {
  "use server";
  const headersList = headers();
  const host = headersList.get("host");
  const email = formData.get("email") as string;
  const newEmail = formData.get("newEmail") as string;

  const res = await api().users[":email"].$put({
    param: { email },
    json: { newEmail, host },
  });

  if (res.ok) redirect(`/manage/${newEmail}`);
}

export default async function Manage({
  params,
}: {
  params: { email: string };
}) {
  const email = decodeURIComponent(params.email);

  const target = await getUserByEmail(email);
  const subs = await getSubscriptionsByEmail(email);

  const roles = target && (await getUserRoles(target.id));
  const roleList = await getRoleList();

  const teams = target && (await getUserTeams(target.id));

  return (
    <main className="px-0 pt-2 md:container md:px-5">
      {target && (
        <section className="mb-6">
          <div className="mb-2 flex justify-between">
            <div className="mb-2 flex items-center gap-2">
              <Avatar className="h-14 w-14">
                <AvatarFallback className="text-2xl">
                  {getEmailAbbreviation(target.email)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <h4 className="text-primary font-semibold">{target.name}</h4>
                <span className="font-semibold">{target.email}</span>
                <span className="font-mono">{target.id}</span>
              </div>
            </div>

            <div className="text-muted-foreground flex w-max flex-col text-right">
              <p>
                created at: {format(target.createdAt, "EEEE, MMM d, h:mm a")}
              </p>
              <p>
                updated at: {format(target.createdAt, "EEEE, MMM d, h:mm a")}
              </p>
            </div>
          </div>

          <form action={assignRole} className="flex items-center gap-2">
            {roles?.map(({ role }) => (
              <Badge
                key={role}
                className="bg-muted text-muted-foreground hover:bg-muted"
              >
                {role}{" "}
                <SubmitButton
                  size="icon"
                  variant="ghost"
                  className="h-5 w-5"
                  formAction={revokeRole.bind(null, {
                    email,
                    role,
                    userId: target.id,
                  })}
                >
                  <X size={14} />
                </SubmitButton>
              </Badge>
            ))}
            <Select name="role">
              <SelectTrigger className="h-6 w-max">
                <SelectValue placeholder="add role" />
              </SelectTrigger>
              <SelectContent>
                {roleList
                  .filter(
                    ({ role }) =>
                      !roles?.some(
                        ({ role: assignedRole }) => assignedRole === role,
                      ),
                  )
                  .map(({ role }) => (
                    <SelectItem value={role} key={role}>
                      {role}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <SubmitButton className="h-7 w-7" size="icon" variant="ghost">
              <Plus size={12} />
            </SubmitButton>
            <input type="hidden" name="userId" value={target.id} />
            <input type="hidden" name="email" value={target.email} />
          </form>
        </section>
      )}

      <section className="-ml-2 mb-6 flex gap-2">
        <Button variant="destructive" className="rounded-full">
          👊 въебать
        </Button>

        <form action={changeEmail} className="flex gap-1">
          <Input
            name="newEmail"
            placeholder="new email"
            defaultValue={decodeURIComponent(params.email)}
          />
          <input
            type="hidden"
            name="email"
            value={decodeURIComponent(params.email)}
          />
          <SubmitButton variant="secondary">change email</SubmitButton>
        </form>
      </section>

      <>
        <h3 className="mb-2 flex items-center gap-2 text-2xl font-semibold">
          subscriptions <BadgeDollarSignIcon size={20} className="mt-1" />
        </h3>
        <section className="-ml-2 mb-6 flex flex-wrap gap-2">
          <form className="bg-muted/50 flex flex-col gap-2 rounded-2xl px-3 py-2">
            <h4 className="text-xl font-semibold">new sub</h4>

            <div className="flex items-center gap-2">
              <RadioGroup
                name="plan"
                required
                className="flex overflow-y-auto p-1"
              >
                <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
                  <RadioGroupItem className="text-xl" value="lite" />
                  <Label
                    htmlFor="lite"
                    className="w-full py-1 font-normal hover:cursor-pointer"
                  >
                    lite
                  </Label>
                </div>
                <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
                  <RadioGroupItem className="text-xl" value="pro" />
                  <Label
                    htmlFor="pro"
                    className="w-full py-1 font-normal hover:cursor-pointer"
                  >
                    pro
                  </Label>
                </div>
                <div className="has-[input:checked]:ring-background flex items-center space-x-2 rounded-sm px-2 text-left align-middle text-xl has-[input:checked]:border-transparent has-[input:checked]:ring-2">
                  <RadioGroupItem className="text-xl" value="ultimate" />
                  <Label
                    htmlFor="ultimate"
                    className="w-full py-1 font-normal hover:cursor-pointer"
                  >
                    ultimate
                  </Label>
                </div>
              </RadioGroup>
              <div className="flex items-center gap-2">
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  className="w-[60px] rounded-md border bg-transparent px-2 py-1 focus:outline-0"
                  required
                />
                <Label
                  htmlFor="quantity"
                  className="w-full py-1 font-normal hover:cursor-pointer"
                >
                  quantity
                </Label>
              </div>
            </div>
            {target && (
              <SubmitButton formAction={approveUser.bind(null, target)}>
                create new subscription
              </SubmitButton>
            )}
          </form>

          {subs?.map((sub) => {
            const {
              id,
              cancelReason,
              quantity,
              planId,
              emailsSentCount,
              emailBounced,
              source,
              team,
              suspended,
              canceled,
              createdAt,
              email,
              teamId,
              updatedAt,
            } = sub;
            return (
              <div
                className="bg-muted/50 min-w-96 rounded-2xl px-3 py-2"
                key={id}
              >
                <div className="flex items-center justify-between">
                  <h4
                    className={cn(
                      "text-destructive mb-1 text-xl font-semibold",
                      team?.name && "text-primary",
                    )}
                  >
                    {team?.name ? team.name : "no team yet"}
                  </h4>

                  <h4 className="text-base font-semibold">
                    <span className="text-muted-foreground">
                      {team?.users?.length} / {quantity}
                    </span>{" "}
                    {planId}
                  </h4>
                </div>

                <p className="font-mono">{id}</p>

                <p className="text-muted-foreground text-base">
                  {emailsSentCount} emails sent{" "}
                  {emailBounced && "/ email bounced"}
                </p>

                <p className="text-base font-semibold text-red-500">
                  {suspended && "suspended"}
                </p>

                <p className="text-base font-semibold text-red-500">
                  {canceled && "canceled: "}
                  {cancelReason}
                </p>
                <div className="mt-4 flex justify-between gap-2">
                  <div className="-ml-2">
                    {!suspended && !canceled && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            formAction={revokeSubscription.bind(null, sub)}
                            variant="secondary"
                            size="sm"
                            className="hover:text-primary h-7 p-2 hover:bg-transparent"
                          >
                            resend onboarding email
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              resend onboarding email?
                            </AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>cancel</AlertDialogCancel>
                            <form action={resendEmail.bind(null, sub)}>
                              <SubmitButton>resend</SubmitButton>
                            </form>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                    {!suspended && !canceled && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="hover:text-primary h-7 p-2 hover:bg-transparent hover:text-red-500"
                          >
                            revoke
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              revoke this subscription from user?
                            </AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>cancel</AlertDialogCancel>
                            <form action={revokeSubscription.bind(null, sub)}>
                              <SubmitButton variant="destructive">
                                revoke
                              </SubmitButton>
                            </form>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>

                  <p className="text-base font-semibold">{source}</p>
                </div>
              </div>
            );
          })}
        </section>

        <h3 className="mb-2 flex items-center gap-2 text-2xl font-semibold">
          teams <Users2Icon size={20} className="mt-1" />
        </h3>
        <section className="-ml-2 mb-6 flex flex-wrap gap-2">
          {teams?.map(
            ({
              id,
              createdAt,
              inviteToken,
              name,
              ownerId,
              subscriptionsId,
              updatedAt,
              users,
            }) => (
              <div
                className="bg-muted/50 min-w-52 rounded-2xl px-3 py-2"
                key={id}
              >
                <h4 className="mb-2 text-xl font-semibold">{name}</h4>

                {users.map(({ email, id }) => (
                  <p className="text-muted-foreground" key={id}>
                    {email}
                  </p>
                ))}
              </div>
            ),
          )}
        </section>
      </>
    </main>
  );
}
