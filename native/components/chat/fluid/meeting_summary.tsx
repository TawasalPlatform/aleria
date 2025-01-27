import { router } from "expo-router";

import { Text } from "@/components/ui/text";
import { CalendarCheck, ChevronForward } from "@/lib/icons";
import { Pressable } from "react-native";

const eventClassName =
  "text-muted-foreground/50 bg-muted/30 w-max group max-w-[90vw] line-clamp-1 text-ellipsis flex flex-row gap-1 items-center rounded-3xl  px-3 py-2 text-sm";

export const MeetingSummary = ({
  title,
  id,
}: {
  title: string;
  id: string;
}) => {
  return (
    <Pressable
      onPress={() => router.push(`/calendar/${id}`)}
      className={eventClassName}
    >
      <CalendarCheck className="text-foreground mr-1 shrink-0" size={14} />
      <Text className="text-muted-foreground/50">
        Meeting {title} has been summarized
      </Text>
      <ChevronForward className="text-primary" size={20} />
    </Pressable>
  );
};
