import { useStoredState } from "@/hooks/useStoredState";
import * as NavigationBar from "expo-navigation-bar";
import { useEffect } from "react";
import {
  Appearance,
  Platform,
  useColorScheme as useNativeScheme,
} from "react-native";

export function useColorScheme() {
  const [settingValue, setSetting] = useStoredState<
    "light" | "dark" | "system"
  >("colorScheme", "system");

  const nativeScheme = useNativeScheme();
  const isDarkColorScheme = nativeScheme === "dark";

  useEffect(() => {
    // resetting to system by default, since user might have changed it in the past
    // this behaviour is to temporarly disabled scheme switch
    Appearance.setColorScheme(null);
  }, []);

  useEffect(() => {
    if (Platform.OS === "android") {
      if (isDarkColorScheme) {
        NavigationBar.setBackgroundColorAsync("black");
      } else {
        NavigationBar.setBackgroundColorAsync("white");
      }
    }
  }, [isDarkColorScheme]);

  return {
    setting: settingValue,
    colorScheme: nativeScheme ?? "dark",
    isDarkColorScheme,
    toggleColorScheme: () => {
      if (settingValue === "system") {
        setSetting("light");
        Appearance.setColorScheme("light");
      } else if (settingValue === "light") {
        setSetting("dark");
        Appearance.setColorScheme("dark");
      } else {
        setSetting("system");
        Appearance.setColorScheme(null);
      }
    },
  };
}
