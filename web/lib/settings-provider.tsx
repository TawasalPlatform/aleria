"use client";

import { getUserSettings, initUserSettings } from "@/app/users/actions";
import { UserSettings } from "@aleria/db";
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
  subscription?: string | null;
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
  subscription?: string | null;
}) => {
  const [settings, setSettings] = useState<UserSettings | undefined | null>(
    savedSettings,
  );
  const [storageLimit, setStorageLimit] = useState<number | undefined>();
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);

  useEffect(() => {
    if (settings && subscription) {
      if (subscription === "lite") {
        setStorageLimit(Number(process.env.NEXT_PUBLIC_LITE_STORAGE_LIMIT));
        setRemainedMessages(
          Number(process.env.NEXT_PUBLIC_LITE_MESSAGES_LIMIT) -
            Number(settings.messagesUsed),
        );
      } else if (subscription === "pro") {
        setStorageLimit(Number(process.env.NEXT_PUBLIC_PRO_STORAGE_LIMIT));
      }
    }
  }, [settings, subscription]);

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
    if (subscription) {
      loadSettings();
    }
  }, []);

  useSocketOn("dataroom_uploaded", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });
  useSocketOn("file_deleted", async () => {
    setSettings((await getUserSettings()) as UserSettings);
  });

  return (
    <UserSettingsContext.Provider
      value={{
        settings,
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
