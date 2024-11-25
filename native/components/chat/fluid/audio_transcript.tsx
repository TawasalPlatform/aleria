import { Text } from "@/components/ui/text";
import { View } from "react-native";

type AudioChunk = {
  text: string;
  speaker: string;
};

export function audio_transcript({ text, speaker }: AudioChunk) {
  return (
    <View className="bg-muted/50 flex w-full max-w-[90vw] flex-col justify-between gap-1.5 rounded-lg p-3 transition-all">
      <Text className="text-muted-foreground text-xs font-medium">
        {speaker}
      </Text>
      <Text className="text-foreground text-sm">{text}</Text>
    </View>
  );
}
