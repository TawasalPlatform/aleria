import { Calendar } from "@/app/(main)/calendar/calendar";
import { getMe } from "@/app/actions";
import { getCalendarWithEvents } from "@aleria/db";

export default async function CalendarPage() {
  const user = await getMe();
  const events = (await getCalendarWithEvents(user.id)).events;

  return (
    <Calendar
      result={events}
      className="max-h-screen pt-12 md:container md:max-h-screen"
    />
  );
}
