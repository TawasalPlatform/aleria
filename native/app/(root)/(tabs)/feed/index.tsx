import { Chat } from "@/components/chat";
import { get } from "@/components/chat/actions";
import { Orb } from "@/components/chat/orb";
import { useSession } from "@/lib/session/provider";
import { Message } from "@aleria/db";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";

function FeedHeader() {
  const session = useSession();
  const name = session?.user?.name;
  return (
    <View>
      <View className="flex-row items-center justify-between px-2 py-1">
        <Text
          className="text-primary text-4xl font-extrabold"
          onPress={() => router.navigate("/settings")}
        >
          {name ? `hi, ${name}` : "greetings"}!
        </Text>
        <Orb />
      </View>
    </View>
  );
}

export default function OrbScreen() {
  const [messages, setMessages] = useState<Message[]>([]);

  async function load() {
    const messages = await get({});
    setMessages(messages);
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  return (
    <View className="flex flex-1 flex-col">
      <View className="h-full">
        <FeedHeader />
        <Chat initialMessages={messages} feed />
      </View>
    </View>
  );
}
