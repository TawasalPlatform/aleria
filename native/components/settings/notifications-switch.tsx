import * as SecureStore from "expo-secure-store";

import { Switch } from "@/components/ui/switch";
import { getDeviceId } from "@/lib/device";
import { api } from "@/lib/hono-client";
import { useTranslations } from "@/lib/i18n/provider";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";

type NotificationsSettings = { enabled: boolean };

export const setNotificationsSettings = async (
  settings: NotificationsSettings | null,
) => {
  if (settings) {
    return SecureStore.setItemAsync("notifications", JSON.stringify(settings), {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  } else {
    return SecureStore.deleteItemAsync("notifications", {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  }
};

export const getNotificationsSettings = (): NotificationsSettings | null => {
  const value = SecureStore.getItem("notifications", {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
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

  async function updateStatus() {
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

  useEffect(() => {
    updateStatus();
  }, []);

  return (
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
            console.log(token);
            registerPushToken(token.data);
            setNotificationsSettings({ enabled: true });
            setEnabled(true);
          }
        } else {
          await unregisterPushToken();
          setNotificationsSettings({ enabled: false });
          setEnabled(false);
        }
        updateStatus();
      }}
    />
  );
};
