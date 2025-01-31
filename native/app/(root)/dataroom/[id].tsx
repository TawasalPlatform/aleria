import { getChat } from "@/app/chats/actions";
import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Chat as ChatType, Message } from "@aleria/db";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DataroomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [chat, setChat] = useState<ChatType | undefined>();

  useEffect(() => {
    async function load() {
      setMessages(await get({ chatId: id }));
      setChat(await getChat(id));
    }

    load();
  }, [id]);

  if (chat) {
    return (
      <SafeAreaView className="h-full" edges={["bottom"]}>
        <Stack.Screen
          options={{
            headerTitle: chat?.name as string,
          }}
        />
        <Chat
          chatId={id as string}
          initialMessages={messages}
          chatKind={chat?.kind}
        />
      </SafeAreaView>
    );
  }
}
