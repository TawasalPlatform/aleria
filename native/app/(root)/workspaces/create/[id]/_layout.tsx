import { useTranslations } from "@/lib/i18n/provider";
import { Stack } from "expo-router/stack";

export default function Layout() {
  const t = useTranslations();

  return (
    <Stack>
      <Stack.Screen
        name="create"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="sources"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
