"use client";

import { getUserSettings, initUserSettings } from "@/app/users/actions";
import { Plan, UserSettings } from "@aleria/db";
import { limits } from "@aleria/db/limits";
import { useSocketOn } from "@aleria/web/lib/socket/client";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface SettingsContextType {
  settings?: Partial<UserSettings> | null;
  plan?: string | null;
  storageLimit?: number;
  messagesRemained: number | null;
  setRemainedMessages: (count: number) => void;
}

export const UserSettingsContext = createContext<SettingsContextType>({
  messagesRemained: null,
  setRemainedMessages: () => {},
} as SettingsContextType);

export const UserSettingsProvider = ({
  children,
  savedSettings,
  plan,
}: {
  children: ReactNode;
  savedSettings?: UserSettings | null;
  plan?: Plan | null;
}) => {
  const [settings, setSettings] = useState<UserSettings | undefined | null>(
    savedSettings,
  );
  const [storageLimit, setStorageLimit] = useState<number | undefined>();
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);

  useEffect(() => {
    if (settings && plan) {
      const storageLimit = limits[plan].storage;
      const messagesLimit = limits[plan].messages;

      setStorageLimit(storageLimit);
      setRemainedMessages(messagesLimit - Number(settings.messagesUsed));
    }
  }, [settings, plan]);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getUserSettings();
      if (settings) {
        setSettings(settings as any);
      } else {
        const initializedSettings = await initUserSettings();
        setSettings(initializedSettings);
      }
    };
    if (plan) {
      loadSettings();
    }
  }, []);

  useSocketOn("dataroom_uploaded", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  useSocketOn("csv_uploaded", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  useSocketOn("file_deleted", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  return (
    <UserSettingsContext.Provider
      value={{
        settings,
        plan,
        storageLimit,
        messagesRemained,
        setRemainedMessages,
      }}
    >
      {children}
    </UserSettingsContext.Provider>
  );
};

export function useSettings() {
  return useContext(UserSettingsContext);
}
