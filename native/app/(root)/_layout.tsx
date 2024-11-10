import { getSession } from "@/hooks/session";
import { Redirect, Stack } from "expo-router";
import "react-native-reanimated";

export default function RootLayout() {
  const session = getSession();

  if (!session) {
    return <Redirect href="/sign-in" />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* <Stack.Screen name="+not-found" /> */}
    </Stack>
  );
}
