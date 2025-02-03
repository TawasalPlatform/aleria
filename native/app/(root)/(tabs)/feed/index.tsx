import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Orb } from "@/components/chat/orb";
import { NotificationsHeader } from "@/components/notifications/header";
import { getSession } from "@/lib/session";
import { Message } from "@aleria/db";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { SocketClient, useSocket } from "@/socket/client";
import * as Notifications from "expo-notifications";

function FeedHeader() {
  const session = getSession();
  const name = session?.user?.name;
  return (
    <View>
      <View className="flex-row items-center justify-between px-2 py-1">
        <Text
          className="text-primary text-4xl font-black"
          onPress={() => router.navigate("/settings")}
        >
          {name ? `hi, ${name}` : "greetings"}!
        </Text>
        <Orb />
      </View>

      <NotificationsHeader />
    </View>
  );
}

async function verifyNotificationsPermission(
  socket: SocketClient | undefined,
  messages: Message[],
) {
  const permission = await Notifications.getPermissionsAsync();

  const state = permission.granted
    ? "granted"
    : permission.canAskAgain
      ? "ask_permission"
      : "open_settings";

  if (state === "granted") {
    // dont ask if permission granted
    return false;
  }

  if (messages.find((m) => m.role.includes("notifications_permission"))) {
    // dont ask if permission already asked
    return false;
  }

  return true;
}

export default function OrbScreen() {
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [shouldAskPermission, setShouldAskPermissions] = useState(false);

  useEffect(() => {
    async function load() {
      const messages = await get({});
      setMessages(messages);
      setShouldAskPermissions(
        await verifyNotificationsPermission(socket, messages),
      );
    }

    load();
  }, []);

  useEffect(() => {
    console.log({ shouldAskPermission });
    if (!shouldAskPermission) return;

    const listener = socket?.on("message_stream-finish", (m) => {
      if (m.chatId) return;
      setShouldAskPermissions(false);
      socket.emit("message_create", {
        role: "app_notifications_permission",
        content: JSON.stringify({
          prompt:
            "Application needs for notifications permission. Answer with  action",
        }),
      });
    });
    return () => {
      listener?.removeListener();
    };
  }, [shouldAskPermission]);

  return (
    <View className="flex flex-1 flex-col">
      <View className="h-full">
        <FeedHeader />
        <Chat initialMessages={messages} feed />
      </View>
    </View>
  );
}
