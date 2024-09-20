"use client";

import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Event } from "@aleria/db";
import {
  addDays,
  differenceInMinutes,
  format,
  formatDistanceToNowStrict,
  isToday,
  startOfHour,
  startOfWeek,
} from "date-fns";
import { CalendarDays, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type EventParams = {
  id: string;
  title: string;
  purpose: string;
  startAt: Date;
  endAt: Date;
};

type Result = Event & {
  error?: string;
};

export function CalendarEvent({
  params,
  result,
}: {
  params: EventParams;
  result: Result;
}) {
  if (params.title && params.startAt && params.endAt && result) {
    return (
      <div className="flex w-full max-w-[655px] items-center gap-2 align-middle">
        <Link
          href={`/calendar/${result?.id}`}
          className="hover:border-primary border-input inset-1 flex w-full items-center justify-between gap-1 overflow-y-auto rounded-lg border px-3 py-3 align-middle"
        >
          <p>{params.title}</p>
          <time
            className="text-muted-foreground text-xs"
            dateTime="2022-01-12T07:30"
          >
            in {formatDistanceToNowStrict(params.startAt)} at&nbsp;
            {format(params.startAt, "HH:mm")}
          </time>
        </Link>
        <Button
          size="icon"
          variant="outline"
          className="hover:bg-background text-muted-foreground hover:border-primary min-h-10 min-w-10 rounded-full"
          asChild
        >
          <Link href={`/calendar`}>
            <CalendarDays size={18} />
          </Link>
        </Button>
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

const stepsInHour = 6;

function minutesToSpan(minutes: number) {
  // 1 hour
  return minutes / (60 / stepsInHour);
}

export function Calendar({
  result,
  className,
}: {
  result: EventParams[];
  className?: string;
}) {
  const [offset, setOffset] = useState<number>(0);
  const [now, setNow] = useState<Date>(new Date());
  const container = useRef<HTMLDivElement>(null);
  const containerNav = useRef<HTMLDivElement>(null);
  const containerOffset = useRef<HTMLDivElement>(null);
  const firstDay = startOfWeek(now, { weekStartsOn: 1 });

  useEffect(() => {
    const calculateOffset = () => {
      const now = new Date();
      const currentMinute = now.getHours() * 60 + now.getMinutes();

      if (
        container.current &&
        containerNav.current &&
        containerOffset.current
      ) {
        const totalHeight = container.current.scrollHeight;
        const navHeight = containerNav.current.offsetHeight;
        const offsetHeight = containerOffset.current.offsetHeight;

        const calculatedOffset =
          ((totalHeight - navHeight - offsetHeight) * currentMinute) / 1440;

        return calculatedOffset;
      }

      return 0;
    };

    function updateOffset() {
      const newOffset = calculateOffset();

      setOffset(newOffset);

      if (container.current) {
        container.current.scrollTo({ top: newOffset });
      }
    }

    updateOffset();

    const timer = setInterval(updateOffset, 60000);
    return () => clearInterval(timer);
  }, []);

  const nowHours = now.getHours();
  const nowMinutes = now.getMinutes();

  const basePath = [
    {
      href: "/calendar",
      title: "september 2024",
      className: "inline-block",
    },
  ];

  return (
    <div
      className={cn(
        "flex max-h-96 w-full flex-col md:max-h-[30rem]",
        className,
      )}
    >
      <header className="bg-background fixed top-10 z-10 flex h-10 w-full items-center justify-between px-4 align-middle md:px-0">
        <HeaderTitle paths={basePath} />

        {/* <Button
          variant="ghost"
          size="icon"
          onClick={() => createNewChat()}
          className="hover:bg-background hover:text-primary"
        >
          <Plus size={18} />
        </Button> */}
      </header>

      <div ref={container} className="isolate flex flex-auto flex-col pt-10">
        <div className="flex max-w-full flex-none flex-col md:max-w-full">
          <div
            ref={containerNav}
            className="bg-background border-border/50 sticky top-0 z-30 flex-none border-b ring-1 ring-black ring-opacity-5 md:pr-8"
          >
            <div className="text-muted-foreground grid grid-cols-7 text-sm leading-6 md:hidden">
              {[...Array(7)].map((_, i) => {
                const day = addDays(firstDay, i);

                return (
                  <button
                    type="button"
                    className="flex flex-col items-center pb-3 pt-2"
                    key={String(day)}
                  >
                    {format(day, "E")}{" "}
                    <span
                      className={cn(
                        "text-muted-foreground mt-1 flex h-8 w-8 items-center justify-center font-semibold",
                        isToday(day) &&
                          "border-primary text-primary mt-1 flex h-8 w-8 items-center justify-center rounded-full border font-semibold",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border-border/50 divide-muted/50 -mr-px hidden grid-cols-7 divide-x border-r text-sm leading-6 text-gray-500 md:grid">
              <div className="col-end-1 w-12" />
              {[...Array(7)].map((_, i) => {
                const day = addDays(firstDay, i);

                return (
                  <div
                    className="flex items-center justify-center py-2"
                    key={String(day)}
                  >
                    <span
                      className={cn(
                        "text-muted-foreground/50 flex items-baseline gap-1",
                        isToday(day) && "text-primary",
                      )}
                    >
                      {format(day, "EE")}{" "}
                      <span
                        className={cn(
                          "text-muted-foreground items-center justify-center font-semibold",
                          isToday(day) && "text-primary",
                        )}
                      >
                        {format(day, "d")}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-auto">
            <div className="ring-muted/50 sticky left-0 z-10 w-12 flex-none ring-1" />
            <div className="grid flex-auto grid-cols-1 grid-rows-1">
              <div
                className="divide-muted/50 relative col-start-1 col-end-2 row-start-1 grid divide-y"
                style={{ gridTemplateRows: "repeat(24, minmax(3.5rem, 1fr))" }}
              >
                <div ref={containerOffset} className="row-end-1 h-7"></div>
                {offset > 0 && (
                  <div
                    className="absolute z-20 !border-transparent"
                    style={{
                      left: 0,
                      right: 0,
                      top: offset + 28,
                    }}
                  >
                    <div className="absolute -top-[0.65rem] left-0 -ml-[2.47rem] flex items-center text-right align-middle text-xs leading-5 text-red-500/90">
                      {format(now, "HH:mm")}
                    </div>
                    <hr className="ml-px h-px border-red-500/90" />
                  </div>
                )}
                {[...Array(24)].map((val, index) => (
                  <div key={index}>
                    <div
                      className={cn(
                        "text-muted-foreground sticky left-0 z-10 -ml-14 -mt-2.5 w-12 pr-2 text-right text-xs leading-5",
                        ((index === nowHours + 1 && nowMinutes > 47) ||
                          (index === nowHours && nowMinutes < 13)) &&
                          "invisible",
                      )}
                    >
                      {index}:00
                    </div>
                  </div>
                ))}
              </div>

              {/* Vertical lines */}
              <div className="divide-muted/50 col-start-1 col-end-2 row-start-1 hidden grid-cols-7 grid-rows-1 divide-x md:grid md:grid-cols-7">
                <div className="col-start-1 row-span-full" />
                <div className="col-start-2 row-span-full" />
                <div className="col-start-3 row-span-full" />
                <div className="col-start-4 row-span-full" />
                <div className="col-start-5 row-span-full" />
                <div className="col-start-6 row-span-full" />
                <div className="col-start-7 row-span-full" />
                <div className="col-start-8 row-span-full w-8" />
              </div>

              <ol
                className="col-start-1 col-end-2 row-start-1 grid grid-cols-1 md:grid-cols-7 md:pr-8"
                style={{
                  gridTemplateRows: `1.75rem repeat(${24 * stepsInHour}, minmax(0, 1fr)) auto`,
                }}
              >
                {result?.map((event) => {
                  const hour = startOfHour(event.startAt).getUTCHours();
                  const duration = differenceInMinutes(
                    event.endAt,
                    event.startAt,
                  );
                  const day = new Date(event.startAt).getDay();

                  return (
                    <li
                      className="relative z-20 mt-px flex"
                      style={{
                        gridRow: `${hour * stepsInHour + 2} / span ${minutesToSpan(duration)}`,
                        gridColumnStart: day,
                      }}
                      key={event.id}
                    >
                      <Link
                        href={`/calendar/${event.id}`}
                        className="bg-background text-primary hover:border-primary/50 border-primary hover:text-primary/50 leading-2 group absolute inset-1 flex flex-col overflow-y-scroll rounded border px-2 py-1 text-xs md:flex-col"
                      >
                        <p className="font-semibold">{event.title}</p>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
