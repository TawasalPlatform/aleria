import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { Calendar, ChevronForward } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Event } from "@aleria/db";
import { format, formatDistanceToNowStrict } from "date-fns";
import { router } from "expo-router";
import { groupBy } from "lodash";
import { Pressable, View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type EventParams = {
  id: string;
  title: string;
  purpose: string;
  startAt: Date;
  endAt: Date;
};

type Props = {
  size: string;
  content: {
    result?: EventParams;
    error?: string;
  };
};

function CalendarEvent({ size, content: { result, error } }: Props) {
  if (result?.startAt) {
    const className = cn(
      "bg-ai-message flex flex-row w-full items-center justify-between gap-1 overflow-y-auto rounded-2xl px-3 py-4",
      size === "condensed" && "py-1 border-0 px-4",
    );

    return (
      <View className="flex flex-row items-center">
        <Pressable
          onPress={() => router.push(`/calendar/${result?.id}`)}
          className={className}
        >
          <Text className="text-xl">{result.title}</Text>
          <Text className="text-muted-foreground text-xs">
            {formatDistanceToNowStrict(result.startAt, { addSuffix: true })}{" "}
            at&nbsp;
            {format(result.startAt, "HH:mm")}
          </Text>
        </Pressable>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex flex-row items-center">
        <ChevronForward color={"#b91c1c"} size={20} className="mr-1" />
        <Text className="font-semibold text-red-700">
          create event action returned error
        </Text>
      </View>
    );
  }
}

function useGroupByDateTitle(events: EventParams[]) {
  const t = useTranslations();

  return groupBy(events, (event) => {
    return t.formatDate(new Date(event?.startAt ?? ""), "EEEE, MMM d");
  });
}

function getResultTitle(
  result?: Event[],
  error?: string,
): { title: string; className?: string } {
  if (error)
    return {
      title: "get calendar events returned error",
      className: "text-red-500",
    };
  if (result?.length === 0)
    return {
      title: "no events yet in calendar. ask to create new!",
      className: "text-orange-500",
    };

  return { title: "our events" };
}

function GetCalendarEvents({
  content: { result, error },
}: {
  content: {
    result?: Event[];
    error?: string;
  };
}) {
  const groupedEvents = useGroupByDateTitle(result ?? []);
  const { title: resultTitle, className: resultClassName } = getResultTitle(
    result,
    error,
  );

  return (
    <View className="flex max-w-[90vw] flex-col gap-1 px-3">
      <LoaderOrTitle
        loadingTitle="Loading events"
        resultTitle={resultTitle}
        resultIcon={Calendar}
        resultClassName={cn("mb-1", resultClassName)}
      />

      {Object.entries(groupedEvents).map(([date, events]) => {
        return (
          <View key={date}>
            <Text className={cn("text-muted-foreground text-sm font-semibold")}>
              {date}
            </Text>
            <View key={date} className={cn("mb-2 gap-1")}>
              {events.map((event) => (
                <View key={event.id}>
                  <CalendarEvent content={{ result: event }} size="condensed" />
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export {
  GetCalendarEvents as get_calendar_events,
  CalendarEvent as new_calendar_event,
};
