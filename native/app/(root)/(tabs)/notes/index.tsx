import {
  createChat,
  deleteChat,
  getChats,
  pinChat,
  updateChatName,
} from "@/app/chats/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { Chat } from "@aleria/db";
import { Link, router } from "expo-router";
import { groupBy } from "lodash";
import { Check, Pen, Plus, Star, StarOff, X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";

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

const SwipeableListItem: React.FC<{
  chat: Chat;
  isShared: boolean;
  isActive: boolean;
  onDeleteChat: (chatId: string) => Promise<void>;
  onUpdateName: (chatId: string, name: string) => Promise<void>;
  onPin: (chatId: string) => Promise<void>;
}> = ({ chat, isShared, isActive, onDeleteChat, onUpdateName, onPin }) => {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(chat.name);
  const swipeableRef = useRef<Swipeable>(null);

  const handleEdit = () => {
    setEdit(true);
    swipeableRef.current?.close();
  };

  const handlePin = () => {
    onPin(chat.id);
    swipeableRef.current?.close();
  };

  const handleDelete = () => {
    onDeleteChat(chat.id);
    swipeableRef.current?.close();
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View className="flex flex-row">
        <TouchableOpacity
          onPress={handleEdit}
          className="justify-center bg-blue-500 px-4"
        >
          <Animated.View style={{ transform: [{ scale }] }}>
            <Pen color="white" size={18} />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handlePin}
          className="justify-center bg-yellow-500 px-4"
        >
          <Animated.View style={{ transform: [{ scale }] }}>
            {chat.isPinned ? (
              <StarOff color="white" size={18} />
            ) : (
              <Star color="white" size={18} />
            )}
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleDelete}
          className="justify-center bg-red-500 px-4"
        >
          <Animated.View style={{ transform: [{ scale }] }}>
            <X color="white" size={18} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    );
  };

  async function handleUpdateName() {
    await onUpdateName(chat.id, name as string);
    setEdit(false);
  }

  return (
    <GestureHandlerRootView>
      <Swipeable
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        rightThreshold={40}
        friction={2}
      >
        <View className="bg-background">
          {edit ? (
            <View className="flex flex-row items-center gap-2">
              <Input
                value={name as string}
                onChangeText={setName}
                autoFocus
                className="bg-muted/50 flex-1 rounded-md border-0 px-0 text-lg"
              />
              <Button size="icon" variant="ghost" onPress={handleUpdateName}>
                <Check size={18} stroke="#9999A1" />
              </Button>
            </View>
          ) : (
            <View className="flex max-h-12 w-full flex-row justify-between py-2">
              <Link
                href={`/notes/${chat.id}`}
                className="text-foreground flex-1 text-lg"
              >
                {chat.name}
              </Link>
            </View>
          )}
        </View>
      </Swipeable>
    </GestureHandlerRootView>
  );
};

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
              {chats.map((chat) => (
                <SwipeableListItem
                  key={chat.id}
                  chat={chat}
                  isShared={true}
                  isActive={false}
                  onDeleteChat={onDeleteChat}
                  onUpdateName={onUpdateName}
                  onPin={onPin}
                />
              ))}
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
