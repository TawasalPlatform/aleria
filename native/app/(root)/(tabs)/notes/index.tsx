import {
  createChat,
  deleteChat,
  getChats,
  pinChat,
  updateChatName,
} from "@/app/chats/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { Chat } from "@aleria/db";
import { Link, router } from "expo-router";
import { groupBy } from "lodash";
import { Pen, Plus, Star, StarOff, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { FlatList, SafeAreaView, useColorScheme, View } from "react-native";

function useGroupByDateTitle(chats: Chat[]) {
  return groupBy(chats, (chat) => {
    const cleanTimestamp = chat.createdAt.split("+")[0].replace(" ", "T");
    return new Date(cleanTimestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      weekday: "long",
    });
  });
}

function ChatList({
  chats,
  onCreateChat,
  onDeleteChat,
  onUpdateName,
  onPin,
}: {
  chats: Chat[];
  onCreateChat: () => Promise<void>;
  onDeleteChat: (chatId: string) => Promise<void>;
  onUpdateName: (chatId: string, name: string) => Promise<void>;
  onPin: (chatId: string) => Promise<void>;
}) {
  const colorScheme = useColorScheme();

  const groupedChats = useGroupByDateTitle(
    chats?.filter(({ isPinned }) => !isPinned),
  );
  const pinned = chats?.filter(({ isPinned }) => !!isPinned);

  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: "notes",
            },
          ]}
        />

        <Button
          variant="ghost"
          size="icon"
          onPress={onCreateChat}
          className="text-primary"
        >
          <Plus stroke={Colors[colorScheme ?? "dark"].text} size={24} />
        </Button>
      </View>
      <FlatList
        className="flex-1"
        data={Object.entries({ pinned: pinned, ...groupedChats })}
        renderItem={({ item: [key, chats] }) => {
          return (
            <View className="mb-6">
              <View className="-mx-1 mb-1 flex flex-row items-center gap-1">
                {key === "pinned" ? (
                  <>
                    <Star stroke="#eab308" size={20} />
                    <Text className="text-lg font-semibold text-yellow-500">
                      pinned
                    </Text>
                  </>
                ) : (
                  <Text className="text-muted-foreground text-lg font-semibold">
                    {key}
                  </Text>
                )}
              </View>
              {chats.map((chat) => {
                const handleEdit = () => {
                  setEditingId(chat.id);
                };

                const handlePin = () => {
                  onPin(chat.id);
                };

                const handleDelete = () => {
                  onDeleteChat(chat.id);
                };

                const actions: SwipeAction[] = [
                  {
                    icon: <Pen className="text-white" size={18} />,
                    backgroundColor: "#3B82F6",
                    onPress: handleEdit,
                  },
                  {
                    icon: chat.isPinned ? (
                      <StarOff className="text-white" size={18} />
                    ) : (
                      <Star className="text-white" size={18} />
                    ),
                    backgroundColor: "#EAB308",
                    onPress: handlePin,
                  },
                  {
                    icon: <X className="text-white" size={18} />,
                    backgroundColor: "#EF4444",
                    onPress: handleDelete,
                  },
                ];

                return (
                  <SwipeableListItem
                    key={chat.id}
                    id={chat.id}
                    content={
                      <Link
                        href={`/notes/${chat.id}`}
                        className="text-foreground mt-[2] line-clamp-1 flex-1 text-ellipsis text-lg"
                      >
                        {chat.name}
                      </Link>
                    }
                    actions={actions}
                    isEditable
                    initialValue={chat.name as string}
                    onUpdate={async (id, value) => {
                      await onUpdateName(id, value);
                      setEditingId(null);
                    }}
                    isEditing={editingId === chat.id}
                    onEditStart={() => setEditingId(chat.id)}
                  />
                );
              })}
            </View>
          );
        }}
        contentContainerClassName="px-4"
      />
    </>
  );
}

export default function HomeScreen() {
  const [chats, setChats] = useState<Chat[] | undefined>(undefined);

  //fix to suspense
  useEffect(() => {
    async function load() {
      setChats(await getChats());
    }

    load();
  }, []);

  const handleDeleteChat = async (chatId: string) => {
    try {
      await deleteChat(chatId);
      setChats((current) => current?.filter((chat) => chat.id !== chatId));
    } catch (error) {
      console.error("Failed to delete:", error);
    }
  };

  const handleUpdateName = async (chatId: string, newName: string) => {
    try {
      const chat = chats?.find((c) => c.id === chatId);
      if (!chat) return;

      const updatedChat = await updateChatName(newName, chat);
      setChats((current) => {
        if (!current) return current;
        return current.map((c) => (c.id === chatId ? updatedChat! : c));
      });
    } catch (error) {
      console.error("Failed to update name:", error);
    }
  };

  const handlePin = async (chatId: string) => {
    try {
      await pinChat(chatId);
      setChats((current) =>
        current?.map((chat) =>
          chat.id === chatId ? { ...chat, isPinned: !chat.isPinned } : chat,
        ),
      );
    } catch (error) {
      console.error("Failed to pin chat:", error);
    }
  };

  const handleCreateChat = async () => {
    try {
      const newChat = await createChat("new note");
      setChats((current) => (current ? [newChat, ...current] : [newChat]));
      router.push(`/notes/${newChat.id}`);
    } catch (error) {
      console.error("error creating chat:", error);
    }
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1">
        {chats && (
          <ChatList
            chats={chats}
            onCreateChat={handleCreateChat}
            onDeleteChat={handleDeleteChat}
            onUpdateName={handleUpdateName}
            onPin={handlePin}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
