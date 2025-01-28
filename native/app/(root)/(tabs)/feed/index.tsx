import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Orb } from "@/components/chat/orb";
import { Toolbar } from "@/components/toolbar";
import { getSession } from "@/lib/session";
import { Message } from "@aleria/db";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";

function FeedHeader() {
  const session = getSession();
  const name = session?.user?.name;
  return (
    <Toolbar
      className="px-2"
      title={name ? `Hi, ${name}!` : "Greetings!"}
      onTitlePress={() => router.navigate("/settings")}
    />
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
    <View className="flex flex-col">
      <View className="h-full">
        <FeedHeader />
        <Orb />
        <Chat initialMessages={messages} feed />
      </View>
    </View>
  );
}
