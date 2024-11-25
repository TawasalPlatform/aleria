import { createEvent, getEvents, updateEvent } from "@/app/calendars/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import {
  addDays,
  addHours,
  addWeeks,
  format,
  isSameDay,
  isToday,
  startOfWeek,
} from "date-fns";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

type Event = {
  agenda: string | null;
  id: string;
  title: string;
  purpose: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  news: string | null;
  related: string | null;
  calendarId: string;
  chatId: string;
};

type EventParams = {
  title: string;
  purpose: string;
  startAt: string;
  endAt: string;
};

type UpdateEventParams = {
  id: string;
  startAt: string;
  endAt: string;
};

interface CalendarProps {
  events: Event[];
  onCreateEvent: (eventData: EventParams) => Promise<void>;
  onUpdateEvent: (eventData: UpdateEventParams) => Promise<void>;
}

const HOUR_HEIGHT = 60;
const HOURS_IN_DAY = 24;

const calculateEventTop = (startAt: string) => {
  const date = new Date(startAt);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return (hours + minutes / 60) * HOUR_HEIGHT + 4;
};

const calculateEventHeight = (startAt: string, endAt: string) => {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const durationInMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
  return (durationInMinutes / 60) * HOUR_HEIGHT - 8;
};

const HourLines = () => {
  return (
    <View className="z-6 absolute left-12 right-0">
      {Array.from({ length: HOURS_IN_DAY }).map((_, hour) => (
        <View key={hour} className="border-border/50 h-[60px] border-t" />
      ))}
    </View>
  );
};

const DraggableEvent = ({
  event,
  onUpdateEvent,
}: {
  event: Event;
  onUpdateEvent: (eventData: UpdateEventParams) => Promise<void>;
}) => {
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const initialPosition = useSharedValue(calculateEventTop(event.startAt));
  const startPosition = useSharedValue(0);
  const lastOffset = useSharedValue(0);

  const snapToGrid = (value: number) => {
    const interval = HOUR_HEIGHT / 4;
    return Math.round(value / interval) * interval;
  };

  const safeUpdateEventTimes = (offset: number) => {
    "worklet";
    try {
      const startDate = new Date(event.startAt);
      const endDate = new Date(event.endAt);
      const minuteOffset = Math.round((offset / HOUR_HEIGHT) * 60);

      const newStartDate = new Date(startDate.getTime() + minuteOffset * 60000);
      const newEndDate = new Date(endDate.getTime() + minuteOffset * 60000);

      runOnJS(onUpdateEvent)({
        id: event.id,
        startAt: newStartDate.toISOString(),
        endAt: newEndDate.toISOString(),
      });
    } catch (error) {
      console.error("Error in safeUpdateEventTimes:", error);
    }
  };

  const gesture = Gesture.Pan()
    .activateAfterLongPress(500)
    .onBegin((e) => {
      isDragging.value = true;
      startPosition.value = e.absoluteY;
      lastOffset.value = translateY.value;
    })
    .onChange((e) => {
      const newTranslate = e.absoluteY - startPosition.value + lastOffset.value;
      translateY.value = newTranslate;
    })
    .onEnd(() => {
      const snappedValue = snapToGrid(translateY.value);
      translateY.value = snappedValue;
      safeUpdateEventTimes(snappedValue);
      lastOffset.value = snappedValue;
      isDragging.value = false;
    })
    .runOnJS(true);

  const rStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    zIndex: isDragging.value ? 100 : 30,
  }));

  const height = calculateEventHeight(event.startAt, event.endAt);

  const handlePress = () => {
    router.push({
      pathname: "/calendar/[id]",
      params: {
        id: event.id,
        title: event.title,
      },
    });
  };

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        className="border-primary bg-background absolute left-1 right-1 z-30 rounded-md border px-2 py-1"
        style={[
          {
            top: initialPosition.value,
            height,
            elevation: isDragging ? 5 : 0,
          },
          rStyle,
        ]}
      >
        <Pressable className="h-full" onPress={handlePress}>
          <Text className="text-primary text-xs font-semibold">
            {event.title}
          </Text>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
};

function Calendar({ events, onCreateEvent, onUpdateEvent }: CalendarProps) {
  const t = useTranslations();
  const colorScheme = useColorScheme();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTimeOffset, setCurrentTimeOffset] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const firstDay = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) =>
    addDays(firstDay, i),
  );

  const scrollToCurrentTime = useCallback(() => {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const scrollPosition = (minutes / 60) * HOUR_HEIGHT;
    const offset = Math.max(0, scrollPosition - 100);

    scrollViewRef.current?.scrollTo({
      y: offset,
      animated: true,
    });
  }, []);

  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      setCurrentTimeOffset((minutes / 60) * HOUR_HEIGHT);
    };

    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timer = setTimeout(scrollToCurrentTime, 100);
    return () => clearTimeout(timer);
  }, [scrollToCurrentTime]);

  const handleNextWeek = () => setSelectedDate(addWeeks(selectedDate, 1));
  const handlePrevWeek = () => setSelectedDate(addWeeks(selectedDate, -1));

  const handleCreateEvent = (hour: number) => {
    const newDate = new Date(selectedDate);
    newDate.setHours(hour);
    newDate.setMinutes(0);
    newDate.setSeconds(0);

    const newEvent = {
      title: t.calendar.newEvent,
      startAt: newDate.toISOString(),
      endAt: addHours(newDate, 1).toISOString(),
      purpose: "",
    };
    onCreateEvent(newEvent);
  };

  const basePath = [
    {
      title: t.formatDate(selectedDate, "MMMM yyyy").toLocaleLowerCase(),
      className: "inline-block",
    },
  ];

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1">
        <View className="mb-2 flex w-full flex-row items-center justify-between pl-3">
          <HeaderTitle paths={basePath} />
          <View className="flex flex-row items-center">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary"
              onPress={handlePrevWeek}
            >
              <ChevronLeft
                color={Colors[colorScheme ?? "dark"].text}
                size={18}
              />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onPress={() => {
                setSelectedDate(new Date());
                scrollToCurrentTime();
              }}
            >
              <Text
                className={cn(
                  "text-foreground",
                  isToday(selectedDate) && "text-primary",
                )}
              >
                {t.calendar.today}
              </Text>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-background hover:text-primary"
              onPress={handleNextWeek}
            >
              <ChevronRight
                color={Colors[colorScheme ?? "dark"].text}
                size={18}
              />
            </Button>
          </View>
        </View>

        <View className="border-border mt-4 flex-row justify-between border-b px-2 pb-2">
          {weekDays.map((day) => (
            <View
              key={day.toISOString()}
              className="flex flex-col items-center justify-center"
            >
              <Text className="text-muted-foreground/50 mb-1 text-xs">
                {format(day, "E")}
              </Text>
              <Button
                key={day.toISOString()}
                variant="ghost"
                size="sm"
                onPress={() => setSelectedDate(day)}
                className={cn(
                  "h-10 w-10 items-center justify-center rounded-full p-2",
                  isToday(day) &&
                    isSameDay(day, selectedDate) &&
                    "bg-primary/5",
                  !isToday(day) && isSameDay(day, selectedDate) && "bg-muted",
                )}
              >
                <Text
                  className={cn(
                    "text-muted-foreground text-sm font-medium",
                    isToday(day) && "text-primary",
                  )}
                >
                  {format(day, "d")}
                </Text>
              </Button>
            </View>
          ))}
        </View>

        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{ paddingTop: 30 }}
          className="flex-1"
        >
          <View className="flex flex-row">
            <View className="z-5 flex w-12 flex-col">
              {Array.from({ length: HOURS_IN_DAY }).map((_, hour) => (
                <View
                  key={hour}
                  className="relative h-[60px] items-center justify-start"
                >
                  <Text className="text-muted-foreground absolute -top-2 text-xs">
                    {`${hour}:00`}
                  </Text>
                </View>
              ))}
            </View>

            <HourLines />

            <View className="flex-1 flex-row">
              {Array.from({ length: HOURS_IN_DAY }).map((_, hour) => (
                <TouchableOpacity
                  key={hour}
                  className="absolute left-0 right-0"
                  style={{
                    top: hour * HOUR_HEIGHT,
                    height: HOUR_HEIGHT,
                  }}
                  onLongPress={() => handleCreateEvent(hour)}
                />
              ))}

              {isToday(selectedDate) && (
                <View
                  className="absolute -left-1 right-0 z-10 flex flex-row items-center"
                  style={{ top: currentTimeOffset }}
                >
                  <View className="absolute -left-10 z-10 rounded bg-red-500/90 px-1 py-0.5">
                    <Text className="text-xs font-medium text-white">
                      {format(new Date(), "HH:mm")}
                    </Text>
                  </View>
                  <View className="absolute left-0 right-0 h-[1px] bg-red-500/90" />
                </View>
              )}

              {events
                .filter((event) =>
                  isSameDay(new Date(event.startAt), selectedDate),
                )
                .map((event) => (
                  <DraggableEvent
                    key={event.id}
                    event={event}
                    onUpdateEvent={onUpdateEvent}
                  />
                ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    async function loadEvents() {
      setEvents(await getEvents());
    }
    loadEvents();
  }, []);

  const handleCreateEvent = async (event: EventParams) => {
    const newEvent = await createEvent(
      event.title,
      event.purpose,
      event.startAt,
      event.endAt,
    );
    setEvents((prev) => [...prev, newEvent]);
  };

  const handleUpdateEvent = async ({
    id,
    startAt,
    endAt,
  }: UpdateEventParams) => {
    await updateEvent(id, {
      startAt: new Date(startAt),
      endAt: new Date(endAt),
    });

    setEvents((prev) =>
      prev.map((event) =>
        event.id === id ? { ...event, startAt, endAt } : event,
      ),
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1">
        <Calendar
          events={events}
          onCreateEvent={handleCreateEvent}
          onUpdateEvent={handleUpdateEvent}
        />
      </View>
    </GestureHandlerRootView>
  );
}
