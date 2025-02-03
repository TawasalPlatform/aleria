import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Orb } from "@/components/chat/orb";
import { NotificationsHeader } from "@/components/notifications/header";
import { getSession } from "@/lib/session";
import { Message } from "@aleria/db";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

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

export default function OrbScreen() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    async function load() {
      setMessages(await get({}));
    }

    load();
  }, []);

  return (
    <View className="flex flex-1 flex-col">
      <View className="h-full">
        <FeedHeader />
        <Chat initialMessages={messages} feed />
      </View>
    </View>
  );
}
