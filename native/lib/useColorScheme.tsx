import useStoredState from "@/hooks/useStoredState";
import { Appearance, useColorScheme as useNativeScheme } from "react-native";

export function useColorScheme() {
  const [settingValue, setSetting] = useStoredState<
    "light" | "dark" | "system"
  >("colorScheme", "system");

  const nativeScheme = useNativeScheme();

  return {
    setting: settingValue,
    colorScheme: nativeScheme ?? "dark",
    isDarkColorScheme: nativeScheme === "dark",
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
