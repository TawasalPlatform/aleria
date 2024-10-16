import { Calendar } from "@/app/(main)/calendar/calendar";
import { getMe } from "@/app/actions";
import { getCalendarWithEvents } from "@aleria/db";
import { format, parse } from "date-fns";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "calendar",
};

export default async function CalendarPage({
  searchParams: { date },
}: {
  searchParams: { date: string };
}) {
  const user = await getMe();
  const events = (await getCalendarWithEvents(user.id)).events;

  return (
    <Calendar
      date={parse(
        date || format(new Date(), "yyyy-MM-dd"),
        "yyyy-MM-dd",
        new Date(),
      )}
      events={events}
      className="max-h-screen pt-12 md:container md:max-h-screen"
    />
  );
}
