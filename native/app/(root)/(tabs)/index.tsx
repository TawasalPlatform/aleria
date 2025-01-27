import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Orb } from "@/components/chat/orb";
import { Message } from "@aleria/db";
import { useEffect, useState } from "react";
import { View } from "react-native";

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
        <Orb />
        <Chat initialMessages={messages} feed />
      </View>
    </View>
  );
}
