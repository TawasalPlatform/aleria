import { getMe } from "@/app/actions";
import { getUserSubscription } from "@aleria/db";
import { redirect } from "next/navigation";
import { PropsWithChildren } from "react";

export default async function CalendarLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const sub = await getUserSubscription(user.id);

  if (sub === "lite" || sub === "pro") {
    redirect("/");
  }

  return children;
}
