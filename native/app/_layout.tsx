// import "@aleria/web/app/globals.css"; // fix it, need to use it
import "@/app/globals.css";
import SpeechToTextProvider from "@/components/voice";
import { NAV_THEME } from "@/constants/Colors";
import { SessionProvider } from "@/lib/session/provider";
import { UserSettingsProvider } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { DefaultTheme, Theme, ThemeProvider } from "@react-navigation/native";
import { PortalHost } from "@rn-primitives/portal";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
export { ErrorBoundary } from "expo-router";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const fonts = DefaultTheme.fonts;

const LIGHT_THEME: Theme = {
  dark: false,
  colors: NAV_THEME.light,
  fonts,
};

const DARK_THEME: Theme = {
  dark: true,
  colors: NAV_THEME.dark,
  fonts,
};

export default function Root() {
  useFonts({
    Cinzel: require("../assets/fonts/Cinzel_400Regular.ttf"),
  });

  const { isDarkColorScheme } = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider value={isDarkColorScheme ? DARK_THEME : LIGHT_THEME}>
        <SpeechToTextProvider>
          <UserSettingsProvider>
            <SafeAreaView className={"bg-background flex-1"} edges={["top"]}>
              <GestureHandlerRootView>
                <SessionProvider>
                  <StatusBar style={isDarkColorScheme ? "light" : "dark"} />
                  <Slot />
                  <PortalHost />
                </SessionProvider>
              </GestureHandlerRootView>
            </SafeAreaView>
          </UserSettingsProvider>
        </SpeechToTextProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
