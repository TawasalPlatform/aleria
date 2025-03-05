import { getMe } from "@/app/actions";
import { LiteCalendarBanner } from "@/components/banners/try-calendar";
import { getUserPlan } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function CalendarLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const plan = await getUserPlan(user.id);

  if (plan === "lite" || plan === "pro") {
    return <LiteCalendarBanner user={user} />;
  }

  return children;
}
