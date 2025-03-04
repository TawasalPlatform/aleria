import { Chat } from "@/components/chat";
import { get } from "@/components/chat/actions";
import { Orb } from "@/components/chat/orb";
import { getSession } from "@/lib/session";
import { Message } from "@aleria/db";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

function FeedHeader() {
  const session = getSession();
  return (
    <View className="absolute left-0 right-0 top-2 z-10">
      <View className="flex-row justify-center">
        {session?.roles.includes("orb") && <Orb />}
      </View>
    </View>
  );
}

export default function Feed() {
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
