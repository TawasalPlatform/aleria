import {
  getUserSettings,
  getUserSubscription,
  initUserSettings,
} from "@/app/users/actions";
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
  subscription: string | null;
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
  const [storageLimit, setStorageLimit] = useState<number | null>(null);
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);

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
    if (settings && subscription) {
      const storageLimit =
        subscription === "lite"
          ? Number(process.env.EXPO_PUBLIC_LITE_STORAGE_LIMIT)
          : Number(process.env.EXPO_PUBLIC_PRO_STORAGE_LIMIT);

      setStorageLimit(storageLimit);
      setRemainedMessages(
        Number(process.env.EXPO_PUBLIC_LITE_MESSAGES_LIMIT) -
          Number(settings.messagesUsed),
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
        subscription,
        messagesRemained,
        setRemainedMessages,
        storageLimit,
      }}
    >
      {children}
    </UserSettingsContext.Provider>
  );
};

export function useSettings() {
  return useContext(UserSettingsContext);
}
