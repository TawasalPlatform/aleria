"use client";

import { DatePicker } from "@/app/(main)/calendar/date-picker";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { cn } from "@/lib/utils";
import { Event } from "@aleria/db";
import {
  addDays,
  addHours,
  addWeeks,
  differenceInMinutes,
  endOfDay,
  formatDistanceToNowStrict,
  isSameDay,
  isToday,
  startOfDay,
  startOfHour,
  startOfWeek,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createEvent } from "./actions";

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

const useBreakpoint = () => {
  const [isMd, setIsMd] = useState(false);

  useEffect(() => {
    const checkBreakpoint = () => {
      setIsMd(window.innerWidth >= 768);
    };

    checkBreakpoint();

    window.addEventListener("resize", checkBreakpoint);

    return () => window.removeEventListener("resize", checkBreakpoint);
  }, []);

  return isMd;
};

export function CalendarEvent({
  params,
  result,
}: {
  params: EventParams;
  result: Result;
}) {
  const t = useTranslations();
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
            dateTime={t.formatDate(params.startAt, "yyyy-MM-dd'T'HH:mm:ss")}
          >
            in {formatDistanceToNowStrict(params.startAt)} at&nbsp;
            {t.formatDate(params.startAt, "HH:mm")}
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
        <ChevronRight size={20} className="me-1" />{" "}
        {t.calendar.createEventError}
      </p>
    );
  }
}

const stepsInHour = 6;

function minutesToSpan(minutes: number) {
  // 1 hour
  return Math.ceil(minutes / (60 / stepsInHour));
}

const dateUrlFormat = "yyyy-MM-dd";

export function Calendar({
  events,
  className,
  date,
}: {
  events: EventParams[];
  className?: string;
  date: Date;
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const { replace } = useRouter();

  const setDate = (date: Date) => {
    replace(`${pathname}?date=${t.formatDate(date, dateUrlFormat)}`);
  };

  const [offset, setOffset] = useState<number>(0);
  const isMd = useBreakpoint();
  const [now, setNow] = useState<Date>(new Date());

  const container = useRef<HTMLDivElement>(null);
  const containerNav = useRef<HTMLDivElement>(null);
  const containerOffset = useRef<HTMLDivElement>(null);

  const firstDay = startOfWeek(date, { weekStartsOn: 1 });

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
        window.scrollTo({
          top: newOffset,
        });
      }
    }

    updateOffset();

    const timer = setInterval(updateOffset, 60000);
    return () => clearInterval(timer);
  }, [date]);

  const nowHours = now.getHours();
  const nowMinutes = now.getMinutes();

  const basePath = [
    {
      href: "/calendar",
      title: t.formatDate(date, "MMMM yyyy").toLocaleLowerCase(),
      className: "inline-block",
    },
  ];

  const handleCellClick = async (
    event: React.MouseEvent<HTMLDivElement>,
    day: Date,
    hour: number,
  ) => {
    const newDate = new Date(day);
    newDate.setHours(hour);
    newDate.setMinutes(0);
    newDate.setSeconds(0);

    const newEvent = {
      title: t.calendar.newEvent,
      purpose: "",
      startAt: newDate,
      endAt: addHours(newDate, 1),
    };

    await createEvent(newEvent as Event);
  };

  return (
    <div
      className={cn(
        "flex max-h-96 w-full flex-col md:max-h-[30rem]",
        className,
      )}
    >
      <header className="bg-background fixed left-0 right-0 top-10 z-10 flex h-10 w-full items-center justify-between px-4 align-middle md:container md:px-4">
        <HeaderTitle className="basis-1/3" paths={basePath} />
        <div className="flex items-center">
          <DatePicker
            mode="single"
            weekStartsOn={1}
            selected={date}
            onSelect={(day) => day && setDate(day)}
          >
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "hover:bg-background hover:text-primary relative",
                !isToday(date) && "text-primary",
              )}
            >
              <CalendarDays size={18} />
            </Button>
          </DatePicker>

          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-background hover:text-primary"
            asChild
          >
            <Link
              href={`/calendar?date=${t.formatDate(isMd ? addWeeks(date, -1) : addDays(date, -1), dateUrlFormat)}`}
            >
              <ChevronLeft size={18} />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hover:bg-background hover:text-primary"
            asChild
          >
            <Link
              href={`/calendar`}
              className={cn(isToday(date) && "text-primary")}
            >
              {t.calendar.today}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-background hover:text-primary"
            asChild
          >
            <Link
              href={`/calendar?date=${t.formatDate(isMd ? addWeeks(date, 1) : addDays(date, 1), dateUrlFormat)}`}
            >
              <ChevronRight size={18} />
            </Link>
          </Button>
        </div>
      </header>

      <div ref={container} className="isolate mt-10 flex flex-auto flex-col">
        <div className="flex max-w-full flex-none flex-col md:max-w-full">
          <div
            ref={containerNav}
            className="bg-background border-border/50 sticky top-0 z-30 flex-none border-b ring-1 ring-black ring-opacity-5 md:pe-8"
          >
            <div className="text-muted-foreground grid grid-cols-1 text-sm leading-6 md:hidden md:grid-cols-7">
              <div className="col-end-1 w-12" />
              {[...Array(isMd ? 7 : 1)].map((_, i) => {
                const day = isMd ? addDays(firstDay, i) : date;
                return (
                  <div
                    className={cn(
                      "flex items-center justify-start py-2",
                      isToday(day) && "bg-primary/5",
                    )}
                    key={String(day)}
                  >
                    <span
                      className={cn(
                        "text-muted-foreground/50 flex items-baseline gap-1",
                        (isToday(day) || (isMd && isSameDay(day, date))) &&
                          "text-primary",
                      )}
                    >
                      {t.formatDate(day, "EEEE")}{" "}
                      <span
                        className={cn(
                          "text-muted-foreground items-center justify-center font-semibold",
                          (isToday(day) || (isMd && isSameDay(day, date))) &&
                            "text-primary",
                        )}
                      >
                        {t.formatDate(day, "d")}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-border/50 divide-muted/50 left-0 right-0 top-20 -me-px hidden grid-cols-7 divide-x border-r text-sm leading-6 text-gray-500 md:grid">
              <div className="col-end-1 w-12" />
              {[...Array(7)].map((_, i) => {
                const day = addDays(firstDay, i);

                return (
                  <div
                    className={cn(
                      "flex items-center justify-center py-2",
                      isToday(day) && "bg-primary/5",
                    )}
                    key={String(day)}
                  >
                    <span
                      className={cn(
                        "text-muted-foreground/50 flex items-baseline gap-1",
                        (isToday(day) || isSameDay(day, date)) &&
                          "text-primary",
                      )}
                    >
                      {t.formatDate(day, "EE")}{" "}
                      <span
                        className={cn(
                          "text-muted-foreground items-center justify-center font-semibold",
                          (isToday(day) || isSameDay(day, date)) &&
                            "text-primary",
                        )}
                      >
                        {t.formatDate(day, "d")}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-auto">
            <div className="grid-muted/50 grid-1 sticky left-0 z-10 w-12 flex-none" />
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
                    <div className="absolute -top-[0.65rem] left-0 -ms-[2.9rem] flex items-center text-right align-middle text-xs leading-5 text-red-500/90">
                      {t.formatDate(now, "HH:mm")}
                    </div>
                    <hr className="ms-px h-px border-red-500/90" />
                  </div>
                )}
                {[...Array(24)].map((val, index) => (
                  <div key={index}>
                    <div
                      className={cn(
                        "text-muted-foreground sticky left-0 z-10 -ms-14 -mt-2.5 w-12 pe-2 text-right text-xs leading-5",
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
                className="col-start-1 col-end-2 row-start-1 grid grid-cols-1 md:grid-cols-7 md:pe-8"
                style={{
                  gridTemplateRows: `1.75rem repeat(${24 * stepsInHour}, minmax(0, 1fr)) auto`,
                }}
              >
                {events
                  ?.filter((event) => {
                    const eventDate = new Date(event.startAt);
                    const firstDayOfWeek = startOfWeek(date, {
                      weekStartsOn: 1,
                    });
                    const lastDayOfWeek = addDays(firstDayOfWeek, 6);

                    if (!isMd) {
                      return isSameDay(eventDate, date);
                    }

                    return (
                      eventDate >= startOfDay(firstDayOfWeek) &&
                      eventDate <= endOfDay(lastDayOfWeek)
                    );
                  })
                  .map((event) => {
                    const hour = startOfHour(event.startAt).getHours();
                    const duration = differenceInMinutes(
                      event.endAt,
                      event.startAt,
                    );
                    const day = new Date(event.startAt).getDay();

                    // Adjust the gridColumnStart calculation to account for the extra column
                    const gridColumnStart = day === 0 ? 7 : day;

                    return (
                      <li
                        className="relative z-20 mt-px flex"
                        style={{
                          gridRow: `${hour * stepsInHour + 2} / span ${minutesToSpan(duration)}`,
                          gridColumnStart: isMd ? gridColumnStart : 1,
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
              <ol
                className="col-start-1 col-end-2 row-start-1 grid grid-cols-1 md:grid-cols-7 md:pe-8"
                style={{
                  gridTemplateRows: `1.75rem repeat(${24 * stepsInHour}, minmax(0, 1fr)) auto`,
                }}
              >
                {[...Array(isMd ? 7 : 1)].map((_, dayIndex) => {
                  const day = addDays(firstDay, dayIndex);

                  return [...Array(24)].map((_, hourIndex) => {
                    return (
                      <li
                        className="z-10 mt-px flex"
                        style={{
                          gridRow: `${hourIndex * stepsInHour + 2} / span ${stepsInHour}`,
                          gridColumnStart: dayIndex + 1,
                        }}
                        key={`${dayIndex}-${hourIndex}`}
                      >
                        <div
                          className="h-full w-full"
                          onDoubleClick={(event) =>
                            handleCellClick(event, day, hourIndex)
                          }
                        />
                      </li>
                    );
                  });
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
