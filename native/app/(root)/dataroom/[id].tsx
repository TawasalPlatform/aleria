import { getChat } from "@/app/chats/actions";
import { get } from "@/app/messages/actions";
import { Chat } from "@/components/chat";
import { Chat as ChatType, Message } from "@aleria/db";
import { PortalHost } from "@rn-primitives/portal";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

const CUSTOM_PORTAL_HOST_NAME = "dataroom-chat";

export default function HomeScreen() {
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

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <Stack.Screen
        options={{
          headerTitle: chat?.name as string,
          headerBackTitle: "dataroom",
        }}
      />

      <Chat chatId={id as string} initialMessages={messages} />
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </SafeAreaView>
  );
}
