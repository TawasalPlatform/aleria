import {
  getUserPlan,
  getUserSettings,
  initUserSettings,
} from "@/components/auth/actions";
import { limits } from "@/lib/limits";
import { useSocketOn } from "@/socket/client";
import { Plan, UserSettings } from "@aleria/db";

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
  plan: string | null;
  messagesRemained: number | null;
  storageLimit: number | null;
  setRemainedMessages: Dispatch<SetStateAction<number | null>>;
}

export const UserSettingsContext = createContext<SettingsContextType>(
  {} as SettingsContextType,
);

export const UserSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Partial<UserSettings>>();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [storageLimit, setStorageLimit] = useState<number | null>(null);
  const [messagesRemained, setRemainedMessages] = useState<number | null>(null);

  useEffect(() => {
    const getPlan = async () => {
      const userPlan = await getUserPlan();
      if (userPlan) {
        setPlan(userPlan);
      }
    };

    const session = getSession();
    if (session) {
      getPlan();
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
    if (settings && plan) {
      const storageLimit = limits[plan].storage;
      const messagesLimit = limits[plan].messages;

      setStorageLimit(storageLimit);
      setRemainedMessages(messagesLimit - Number(settings.messagesUsed));
    }
  }, [settings, plan]);

  useSocketOn("dataroom_uploaded", async () => {
    const settings = (await getUserSettings()) as Partial<UserSettings>;
    setSettings(settings);
  });

  return (
    <UserSettingsContext.Provider
      value={{
        settings,
        plan,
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
