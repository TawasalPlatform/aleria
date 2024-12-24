// import "@aleria/web/app/globals.css"; // fix it, need to use it
import "@/app/globals.css";
import SpeechToTextProvider from "@/components/voice";
import TextToSpeechProvider from "@/components/voice/tts";

import { NAV_THEME } from "@/constants/Colors";
import { urls } from "@/lib/env";
import { UserSettingsProvider } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { SocketProvider } from "@/socket/client";
import { Theme, ThemeProvider } from "@react-navigation/native";
import { PortalHost } from "@rn-primitives/portal";
import { Slot, SplashScreen } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as React from "react";
import "react-native-reanimated";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
export { ErrorBoundary } from "expo-router";

const LIGHT_THEME: Theme = {
  dark: false,
  colors: NAV_THEME.light,
};

const DARK_THEME: Theme = {
  dark: true,
  colors: NAV_THEME.dark,
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function Root() {
  const { isDarkColorScheme } = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider value={isDarkColorScheme ? DARK_THEME : LIGHT_THEME}>
        <SocketProvider url={urls().ws}>
          <TextToSpeechProvider>
            <SpeechToTextProvider>
              <UserSettingsProvider>
                <SafeAreaView
                  className={"bg-background flex-1"}
                  edges={["top"]}
                >
                  <StatusBar style={isDarkColorScheme ? "light" : "dark"} />
                  <Slot />
                  <PortalHost />
                </SafeAreaView>
              </UserSettingsProvider>
            </SpeechToTextProvider>
          </TextToSpeechProvider>
        </SocketProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
