import * as SecureStore from "expo-secure-store";

import { Switch } from "@/components/ui/switch";
import { getDeviceId } from "@/lib/device";
import { api } from "@/lib/hono-client";
import { useTranslations } from "@/lib/i18n/provider";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";
import { SettingsItem } from ".";

type NotificationsSettings = { enabled: boolean };

export const setNotificationsSettings = async (
  session: NotificationsSettings | null,
) => {
  if (session) {
    return SecureStore.setItemAsync("notifications", JSON.stringify(session), {
      keychainAccessible: SecureStore.ALWAYS,
    });
  } else {
    return SecureStore.deleteItemAsync("notifications", {
      keychainAccessible: SecureStore.ALWAYS,
    });
  }
};

export const getNotificationsSettings = (): NotificationsSettings | null => {
  const value = SecureStore.getItem("notifications", {
    keychainAccessible: SecureStore.ALWAYS,
  });
  return value && JSON.parse(value);
};

async function registerPushToken(token: string) {
  try {
    const platform = Platform.OS;
    const deviceId = getDeviceId();
    console.log("registering push token", {
      token,
      platform,
      deviceId,
    });
    const res = await api().notifications.register.$post({
      json: { token, platform, deviceId },
    });
    console.log("registerPushToken response", await res.text());
    // return (await res.json()).event;
  } catch (e) {
    console.log("registerPushToken error", e);
  }
}

async function unregisterPushToken() {
  try {
    const res = await api().notifications.unregister.$delete({
      json: { deviceId: getDeviceId() },
    });
    console.log("unregisterPushToken response", await res.text());
  } catch (e) {
    console.log("unregisterPushToken error", e);
  }
}

export const NotificationsSettingsItem = () => {
  const t = useTranslations();
  const [enabled, setEnabled] = useState(!!getNotificationsSettings()?.enabled);
  const [status, setStatus] = useState<
    "granted" | "ask_permission" | "open_settings"
  >();

  useEffect(() => {
    async function load() {
      const permission = await Notifications.getPermissionsAsync();
      if (permission.granted) {
        setStatus("granted");
      } else {
        if (permission.canAskAgain) {
          setStatus("ask_permission");
        } else {
          setStatus("open_settings");
        }
      }
    }
    load();
  }, []);

  return (
    <SettingsItem
      title={t.notifications}
      value={
        <Switch
          checked={status === "granted" && enabled}
          onCheckedChange={async function (checked: boolean) {
            if (checked) {
              if (status === "open_settings") {
                Linking.openSettings();
                return;
              }
              const result = await Notifications.requestPermissionsAsync();
              console.log("requestPermissionsAsync", { result });
              if (result.granted) {
                const token = await Notifications.getDevicePushTokenAsync();
                registerPushToken(token.data);
                setEnabled(true);
              }
            } else {
              await unregisterPushToken();
              setNotificationsSettings({ enabled: false });
              setEnabled(false);
            }
          }}
        />
      }
      onClick={() => {}}
    />
  );
};
