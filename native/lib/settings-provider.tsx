import { getUserSettings } from "@/app/users/actions";
import useStoredState from "@/hooks/useStoredState";
import { UserSettings } from "@aleria/db";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface SettingsContextType {
  settings?: Partial<UserSettings>;
  setSettings: (settings: Partial<UserSettings>) => void;
  voiceType: "male" | "female";
  setVoiceType: (type: "male" | "female") => void;
}

export const UserSettingsContext = createContext<SettingsContextType>(
  {} as SettingsContextType,
);

export const UserSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Partial<UserSettings>>();
  const [voiceType, setVoiceType] = useStoredState<"male" | "female">(
    "voice_type",
    "female",
  );

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getUserSettings();
      if (settings) {
        setSettings(settings);
      }
    };

    loadSettings();
  }, []);

  return (
    <UserSettingsContext.Provider
      value={{ settings, setSettings, voiceType, setVoiceType }}
    >
      {children}
    </UserSettingsContext.Provider>
  );
};

export function useSettings() {
  return useContext(UserSettingsContext);
}
