import { getMe } from "@/app/actions";
import { getUserSubscription } from "@aleria/db";
import { PropsWithChildren } from "react";
import { redirect } from "next/navigation";

export default async function CalendarLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const sub = await getUserSubscription(user.id);

  if (sub) {
    redirect("/");
  }

  return children;
}
