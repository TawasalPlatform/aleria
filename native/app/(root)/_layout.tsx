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
    return <Redirect href="/sign-in" />;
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
              (route.params as CalendarRouteParams)?.title ||
              t.calendar.newEvent,
            gestureEnabled: true,
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primarys">
                  {t.calendar.navigation.close}
                </Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen
          name="calendar/invite"
          options={{
            presentation: "modal",
            headerTitle: t.calendar.share.title,
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">
                  {t.calendar.navigation.back}
                </Text>
              </TouchableOpacity>
            ),
          }}
        />

        <Stack.Screen
          name="workspaces/create"
          options={{
            presentation: "modal",
            headerTitle: "create workspace",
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
          name="dataroom/[id]"
          options={{
            presentation: "modal",
            headerTitle: "dataroom",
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
          name="notes/[id]"
          options={{
            presentation: "modal",
            headerTitle: "notes",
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
          name="workspaces/[id]/index"
          options={{
            presentation: "modal",
            headerTitle: "workspace",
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
          name="workspaces/[id]/sources"
          options={{
            presentation: "modal",
            headerTitle: "add sources",
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Text className="text-primary">
                  {t.calendar.navigation.close}
                </Text>
              </TouchableOpacity>
            ),
          }}
        />
      </Stack>
    </DragndropContextProvider>
  );
}
