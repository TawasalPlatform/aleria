import { OrbProvider } from "@/components/chat/orb";
import { DragndropContextProvider } from "@/components/dataroom/dnd-context";
import { urls } from "@/lib/env";
import { getSession } from "@/lib/session";
import { SessionProvider } from "@/lib/session/provider";
import { SocketProvider } from "@/socket/client";
import { Redirect, Stack } from "expo-router";

import "react-native-reanimated";

export default function RootLayout() {
  const session = getSession();

  if (!session) {
    console.log("redirecting to signin");
    return <Redirect href="/auth/sign-in" />;
  }

  if (session.roles.length === 0) {
    console.log("redirecting to waitlist");
    return <Redirect href="/auth/waitlist" />;
  }

  return (
    <SessionProvider>
      <SocketProvider url={urls().ws}>
        <OrbProvider>
          <DragndropContextProvider>
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

              <Stack.Screen
                name="calendar/[id]"
                options={{ presentation: "modal" }}
              />
              <Stack.Screen
                name="calendar/invite"
                options={{ presentation: "modal" }}
              />

              <Stack.Screen
                name="chats/[id]"
                options={{
                  presentation: "transparentModal",
                  headerShown: false,
                }}
              />

              <Stack.Screen
                name="workflows/create/[id]"
                options={{ presentation: "modal" }}
              />

              <Stack.Screen
                name="workflows/create/index"
                options={{ presentation: "modal" }}
              />

              <Stack.Screen
                name="dataroom/[id]"
                options={{
                  presentation: "modal",
                }}
              />

              <Stack.Screen
                name="notes/[id]"
                options={{
                  presentation: "modal",
                }}
              />

              <Stack.Screen
                name="workflows/[id]/index"
                options={{
                  presentation: "modal",
                }}
              />

              <Stack.Screen
                name="settings/index"
                options={{
                  presentation: "modal",
                }}
              />

              <Stack.Screen
                name="settings/delete-account"
                options={{
                  presentation: "modal",
                }}
              />
            </Stack>
          </DragndropContextProvider>
        </OrbProvider>
      </SocketProvider>
    </SessionProvider>
  );
}
