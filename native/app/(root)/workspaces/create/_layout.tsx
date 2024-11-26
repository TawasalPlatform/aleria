import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { router } from "expo-router";
import { Stack } from "expo-router/stack";
import { TouchableOpacity } from "react-native";

export default function Layout() {
  const t = useTranslations();

  return (
    <Stack>
      <Stack.Screen
        name="create"
        options={{
          headerTitle: "create wokespace",
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary">
                {t.calendar.navigation.close}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="sources"
        options={{
          headerTitle: "add sources",
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-primary">{t.calendar.navigation.back}</Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
}
