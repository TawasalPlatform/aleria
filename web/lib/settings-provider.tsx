"use client";

import { getUserSettings, initUserSettings } from "@/app/users/actions";
import { Subscription, UserSettings } from "@aleria/db";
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
  subscription?: Subscription | null;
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
  subscription,
}: {
  children: ReactNode;
  savedSettings?: UserSettings | null;
  subscription?: Subscription | null;
}) => {
  const [settings, setSettings] = useState<UserSettings | undefined | null>(
    savedSettings,
  );
  const [storageLimit, setStorageLimit] = useState<number | undefined>();
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);

  useEffect(() => {
    if (settings && subscription?.planId) {
      const storageLimit = limits[subscription.planId].storage;
      const messagesLimit = limits[subscription.planId].messages;

      setStorageLimit(storageLimit);
      setRemainedMessages(messagesLimit - Number(settings.messagesUsed));
    }
  }, [settings, subscription?.planId]);

  useEffect(() => {
    const loadSettings = async () => {
      const settings = await getUserSettings();
      if (settings) {
        setSettings(settings as any);
      } else {
        const initializedSettings = await initUserSettings();
        setSettings(initializedSettings as UserSettings);
      }
    };
    if (subscription?.planId) {
      loadSettings();
    }
  }, []);

  useSocketOn("dataroom_uploaded", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  useSocketOn("limit_exceeded", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  useSocketOn("limit_reset", async () => {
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
        plan: subscription?.planId,
        subscription,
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
