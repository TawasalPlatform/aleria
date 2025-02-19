import { getMe } from "@/app/actions";
import { LiteCalendarBanner } from "@/components/banners/try-calendar";
import { getUserSubscription } from "@aleria/db";
import { PropsWithChildren } from "react";

export default async function CalendarLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const sub = await getUserSubscription(user.id);

  if (sub === "lite" || sub === "pro") {
    return <LiteCalendarBanner />;
  }

  return children;
}
