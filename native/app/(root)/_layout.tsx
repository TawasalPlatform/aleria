import { DragndropContextProvider } from "@/components/dataroom/dnd-context";
import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { getSession } from "@/lib/session";
import { Redirect, router, Stack } from "expo-router";
import { TouchableOpacity } from "react-native";
import "react-native-reanimated";

type CalendarRouteParams = {
  title?: string;
  id?: string;
};

export default function RootLayout() {
  const session = getSession();
  const t = useTranslations();

  if (!session) {
    console.log("redirecting to signin");
    return <Redirect href="/auth/sign-in" />;
  }

  if (session.roles.length === 0) {
    console.log("redirecting to waitlist");
    return <Redirect href="/auth/waitlist" />;
  }

  return (
    <DragndropContextProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        <Stack.Screen
          name="calendar/[id]"
          options={({ route }) => ({
            presentation: "modal",
            headerTitle:
              (route.params as CalendarRouteParams)?.title || t.newEvent,
            gestureEnabled: true,
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">{t.close}</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen
          name="calendar/invite"
          options={{
            presentation: "modal",
            headerTitle: t.share,
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">{t.back}</Text>
              </TouchableOpacity>
            ),
          }}
        />

        <Stack.Screen
          name="workspaces/create"
          options={{ headerShown: false, presentation: "modal" }}
        />

        <Stack.Screen
          name="dataroom/[id]"
          options={{
            presentation: "modal",
            headerTitle: "dataroom",
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">{t.close}</Text>
              </TouchableOpacity>
            ),
          }}
        />

        <Stack.Screen
          name="notes/[id]"
          options={{
            presentation: "modal",
            headerTitle: "notes",
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">{t.close}</Text>
              </TouchableOpacity>
            ),
          }}
        />

        <Stack.Screen
          name="workspaces/[id]/index"
          options={{
            presentation: "modal",
            headerTitle: "workspace",
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">{t.close}</Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="settings/delete-account"
          options={{
            presentation: "modal",
            headerShown: false,
          }}
        />
      </Stack>
    </DragndropContextProvider>
  );
}
