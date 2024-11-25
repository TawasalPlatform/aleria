import React from "react";

import { getEvent } from "@/app/calendars/actions";
import { getChatWithRights } from "@/app/chats/actions";
import { get } from "@/app/messages/actions";
import Recording from "@/components/calendar/recording";
import { Chat } from "@/components/chat";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Hints } from "@/components/ui/hints";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { getSession } from "@/lib/session";
import { Chat as ChatType, Message } from "@aleria/db";
import { format, formatDistanceToNowStrict } from "date-fns";
import { router, useLocalSearchParams } from "expo-router";
import { UserPlus2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Event {
  id: string;
  agenda: string | null;
  chatId: string;
  title: string;
  purpose: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  news: string | null;
  related: string | null;
  calendarId: string;
}

export default function EventModal() {
  const { id } = useLocalSearchParams();
  const t = useTranslations();
  const session = getSession();
  const colorScheme = useColorScheme();

  const [messages, setMessages] = useState<Message[] | undefined>(undefined);
  const [event, setEvent] = useState<Event>();
  const [chat, setChat] = useState<ChatType | undefined>(undefined);

  useEffect(() => {
    async function load() {
      setEvent(await getEvent(id as string));
      setChat(await getChatWithRights(id as string));
      setMessages(await get({ chatId: id as string }));
    }

    load();
  }, [id]);

  async function handleTranscribed() {
    setMessages(await get({ chatId: id as string }));
  }

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      {event && session?.user.id && (
        <View className="flex-1">
          <View className="border-border/50 mt-2 flex w-full flex-row items-center justify-between gap-4 border-b px-2 pb-4">
            <View className="flex flex-shrink flex-col items-start">
              <HeaderTitle
                paths={[
                  {
                    title: event?.title,
                  },
                ]}
              />
              {event && (
                <Text className="text-muted-foreground text-sm font-normal">
                  <Text>{format(new Date(event.startAt), "HH:mm")}</Text>
                  <Text> </Text>
                  <Text>{t.to} </Text>
                  <Text>{format(new Date(event.endAt), "HH:mm")}</Text>
                  <Text>, </Text>
                  <Text>
                    {formatDistanceToNowStrict(new Date(event.startAt), {
                      addSuffix: true,
                    })}
                  </Text>
                </Text>
              )}
            </View>
            {chat?.id &&
              chat?.usersToChats &&
              session?.user.id === chat.userId && (
                <View className="text-right">
                  <Button
                    variant="ghost"
                    onPress={() =>
                      router.push({
                        pathname: "/calendar/invite",
                        params: {
                          id,
                          chat: JSON.stringify(chat),
                          owner: JSON.stringify(session?.user),
                          users: JSON.stringify(chat.usersToChats),
                        },
                      })
                    }
                    className="flex flex-row items-center gap-1 rounded-full hover:bg-transparent"
                  >
                    <UserPlus2
                      size={22}
                      color={Colors[colorScheme ?? "dark"].text}
                    />
                  </Button>
                </View>
              )}
          </View>

          {messages && messages.length === 0 && (
            <Hints className="w-full">
              <Recording
                chatId={id as string}
                userId={session.user.id}
                onTranscribed={handleTranscribed}
              />
            </Hints>
          )}
          {messages && messages.length > 0 && (
            <Chat chatId={id as string} initialMessages={messages} />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
