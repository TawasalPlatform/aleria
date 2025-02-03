import { getDeviceId } from "@/lib/device";
import { api } from "@/lib/hono-client";
import { useSocket, useSocketOn } from "@/socket/client";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function sendPushNotification(expoPushToken: string) {
  const message = {
    to: expoPushToken,
    sound: "default",
    title: "Original Title",
    body: "And here is the body!",
    data: { someData: "goes here" },
  };

  await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Accept-encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
}

function handleRegistrationError(errorMessage: string) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

function useRequestPermissions() {
  const { socket } = useSocket();
  const requestPermissions = async () => {
    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    console.log("getPermissionsAsync", { existingStatus });
    if (existingStatus !== "granted") {
      const result = await Notifications.requestPermissionsAsync();
      console.log("requestPermissionsAsync", { result });
      if (!result.granted) {
        socket?.emit("message_send", {
          content: "User rejected push notification permission request.",
          role: "application_event",
        });
      }
    } else {
    }
  };
  return requestPermissions;
}

console.log("deviceinfo", { Device });
async function registerPushToken(token: string, platform: string) {
  try {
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

export const NotificationsHeader = () => {
  const { socket } = useSocket();
  const [status, setStatus] = useState("fetching");
  const requestPermissions = useRequestPermissions();

  const updateStatus = async () => {
    try {
      const permission = await Notifications.getPermissionsAsync();

      const newStatus = permission.granted
        ? "granted"
        : permission.canAskAgain
          ? "ask_permission"
          : "open_settings";

      setStatus(newStatus);
      const token = await Notifications.getDevicePushTokenAsync();

      if (permission.granted && token.data) {
        registerPushToken(token.data, token.type);
      }
      return newStatus;
    } catch (e) {
      console.log("getDevicePushTokenAsync error", e);
    }
  };
  useSocketOn("message_stream-finish", () => {});
  useEffect(() => {
    updateStatus();
  }, []);

  return <></>;
};
