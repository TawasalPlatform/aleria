import {
  getUserSettings,
  getUserSubscription,
  initUserSettings,
} from "@/app/users/actions";
import useStoredState from "@/hooks/useStoredState";
import { useSocketOn } from "@/socket/client";
import { UserSettings } from "@aleria/db";
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useEffect,
  useState,
} from "react";
import { getSession } from "./session";

interface SettingsContextType {
  settings?: Partial<UserSettings>;
  setSettings: (settings: Partial<UserSettings>) => void;
  voiceType: "male" | "female";
  setVoiceType: (type: "male" | "female") => void;
  subscription: string | null;
  storage: number | null;
  setStorage: Dispatch<SetStateAction<number | null>>;
  messagesRemained: number | null;
  storageLimit: number | null;
  setRemainedMessages: Dispatch<SetStateAction<number | null>>;
}

export const UserSettingsContext = createContext<SettingsContextType>(
  {} as SettingsContextType,
);

export const UserSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Partial<UserSettings>>();
  const [subscription, setSubscription] = useState<string | null>(null);
  const [storage, setStorage] = useState<number | null>(null);
  const [storageLimit, setStorageLimit] = useState<number | null>(null);
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);
  const [voiceType, setVoiceType] = useStoredState<"male" | "female">(
    "voice_type",
    "female",
  );

  useEffect(() => {
    const getSubscription = async () => {
      const subscription = await getUserSubscription();
      if (subscription) {
        setSubscription(subscription);
      }
    };
    const session = getSession();
    if (session) {
      getSubscription();
    }
  }, []);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getUserSettings();
      if (settings) {
        setSettings(settings);
      }
      if (!settings) {
        const settings = await initUserSettings();
        if (settings) {
          setSettings(settings);
        }
      }
    };
    const session = getSession();
    if (session) {
      loadSettings();
    }
  }, []);

  useEffect(() => {
    if (subscription === "lite" && settings?.storageUsed) {
      setStorage(
        Number(process.env.EXPO_PUBLIC_LITE_STORAGE_LIMIT) -
          settings.storageUsed,
      );
      setStorageLimit(Number(process.env.EXPO_PUBLIC_LITE_STORAGE_LIMIT));
    }
    if (subscription === "pro" && settings?.storageUsed) {
      setStorage(
        Number(process.env.EXPO_PUBLIC_PRO_STORAGE_LIMIT) -
          settings.storageUsed,
      );
      setStorageLimit(Number(process.env.EXPO_PUBLIC_PRO_STORAGE_LIMIT));
    }
  }, [settings, subscription]);

  useEffect(() => {
    if (subscription === "lite" && settings?.messagesUsed) {
      setRemainedMessages(
        Number(process.env.EXPO_PUBLIC_LITE_MESSAGES_LIMIT) -
          settings.messagesUsed,
      );
    }
  }, [settings, subscription]);

  useSocketOn("dataroom_uploaded", async () => {
    const settings = (await getUserSettings()) as Partial<UserSettings>;
    setSettings(settings);
  });

  return (
    <UserSettingsContext.Provider
      value={{
        settings,
        setSettings,
        voiceType,
        setVoiceType,
        subscription,
        storage,
        messagesRemained,
        setRemainedMessages,
        storageLimit,
        setStorage,
      }}
    >
      {children}
    </UserSettingsContext.Provider>
  );
};

export function useSettings() {
  return useContext(UserSettingsContext);
}
