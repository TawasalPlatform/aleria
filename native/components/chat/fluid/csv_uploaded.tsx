import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ChevronRight } from "@/lib/icons";
import { Linking, View } from "react-native";

export const csv_uploaded = ({
  fileName,
  docId,
  chatId,
  subscription,
}: {
  fileName: string;
  docId: string;
  chatId?: string;
  subscription?: string;
}) => {
  const href = chatId
    ? `${process.env.EXPO_PUBLIC_URL}/csv/${docId}?chatId=${chatId}`
    : `${process.env.EXPO_PUBLIC_URL}/csv/${docId}`;

  async function open() {
    await Linking.openURL(href);
  }

  return (
    <View className="border-primary rounded-3xl border-2 px-3 pb-4 pt-1">
      <View className="-mr-4 mb-1 gap-2">
        <Text className="text-2xl font-semibold">
          csv is cool, but aleria table better
        </Text>

        <Button
          variant="ghost"
          className="native:px-0 flex-row items-center justify-start px-0"
          onPress={() => open()}
        >
          <Text className="text-primary text-4xl">
            {subscription === "lite"
              ? "upgrade to pro"
              : "convert to aleria table"}{" "}
          </Text>
          <ChevronRight className="text-primary" size={18} />
        </Button>
      </View>

      <Text className="text-muted-foreground text-balance text-base">
        convert {fileName} to aleria table to be able query it
      </Text>
    </View>
  );
};
