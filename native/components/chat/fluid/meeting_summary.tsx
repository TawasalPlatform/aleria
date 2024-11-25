import { router } from "expo-router";

import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { CalendarCheck, ChevronRight } from "lucide-react-native";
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
  const colorScheme = useColorScheme();
  return (
    <Pressable
      onPress={() => router.push(`/calendar/${id}`)}
      className={eventClassName}
    >
      <CalendarCheck
        className="mr-1 shrink-0"
        color={Colors[colorScheme ?? "light"].text}
        size={14}
      />
      <Text className="text-muted-foreground/50">
        Meeting {title} has been summarized
      </Text>
      <ChevronRight color={Colors[colorScheme ?? "light"].icon} size={20} />
    </Pressable>
  );
};
