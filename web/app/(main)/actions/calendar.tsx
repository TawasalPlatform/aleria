"use client";

import { cn } from "@/lib/utils";
import { format, formatDistanceToNowStrict } from "date-fns";
import { groupBy } from "lodash";
import { Calendar, ChevronRight } from "lucide-react";
import Link from "next/link";
import { LoaderOrTitle } from "./loader-or-title";

type EventParams = {
  id: string;
  title: string;
  purpose: string;
  startAt: Date;
  endAt: Date;
};

type Result = EventParams & {
  error?: string;
};

export function CalendarEvent({
  result,
  size,
}: {
  result: Result;
  size?: "condensed";
}) {
  if (result?.startAt) {
    const className = cn(
      "hover:border-primary border-input inset-1 flex w-full items-center justify-between gap-1 overflow-y-auto rounded-lg border px-3 py-3 align-middle",
      size === "condensed" && "py-1 border-0 px-0 hover:text-primary",
    );

    return (
      <div className="flex w-full max-w-[655px] items-center gap-2 align-middle">
        <Link href={`/calendar/${result?.id}`} className={className}>
          <p>{result.title}</p>
          <time className="text-muted-foreground text-xs">
            {formatDistanceToNowStrict(result.startAt, { addSuffix: true })}{" "}
            at&nbsp;
            {format(result.startAt, "HH:mm")}
          </time>
        </Link>
      </div>
    );
  }

  if (result?.error) {
    return (
      <p className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} className="mr-1" /> create event action returned
        error
      </p>
    );
  }
}

function groupByDateTitle(events: EventParams[]) {
  return groupBy(events, (event) => {
    return new Date(event?.startAt ?? "").toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  });
}

export function GetCalendarEvents({ result }: { result?: EventParams[] }) {
  const groupedEvents = groupByDateTitle(result ?? []);
  const noEvents = result?.length === 0;
  const resultTitle = noEvents
    ? "no events yet in calendar. ask to create new!"
    : "our events";
  const resultClassName = noEvents && "text-orange-500";

  return (
    <section className="flex w-full max-w-[655px] flex-col gap-1">
      <LoaderOrTitle
        loadingTitle="Loading events"
        resultTitle={resultTitle}
        resultIcon={Calendar}
        resultClassName={cn("mb-1", resultClassName)}
      />

      {Object.entries(groupedEvents).map(([date, events]) => {
        return (
          <>
            <p className={cn("text-muted-foreground text-sm font-semibold")}>
              {date}
            </p>
            <ul key={date} className={cn("mb-4")}>
              {events.map((event) => (
                <li key={event.id}>
                  <CalendarEvent result={event} size="condensed" />
                </li>
              ))}
            </ul>
          </>
        );
      })}
    </section>
  );
}
