import { get } from "@/app/messages/actions";
import { getWorkspace } from "@/app/workspaces/actions";
import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { Plan } from "@/components/workspaces/plan";
import {
  // addStep,
  ChatRoles,
  Chat as ChatType,
  ExtendedMessage,
  Step,
  StrippedDoc,
  User,
  Workspace as WorkspaceType,
} from "@aleria/db";
import { PortalHost } from "@rn-primitives/portal";
import { Stack, useLocalSearchParams } from "expo-router";
import {
  ChevronDown,
  ChevronUp,
  GemIcon,
  Link2,
  Trash2,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// import { Alert } from "@/components/chat/alert";
// import { Collab } from "@/components/collab";
// import { SelectProvider } from "@/lib/chat/select";
import { HeaderTitle } from "@/components/header-title";
import { Colors } from "@/constants/Colors";
import { useSocketOn } from "@/socket/client";
import { useColorScheme } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { FullWindowOverlay } from "react-native-screens";
import WorkspaceResult from "./result";

const CUSTOM_PORTAL_HOST_NAME = "workspace-chat";

function Menu({
  workspace,
  user,
  chat,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  user: User;
  chat: ChatType & { rights: ChatRoles };
}) {
  const colorScheme = useColorScheme();

  if (user?.id !== chat.userId) return null;

  const handleShare = async () => {
    const url = `workspace/${workspace.id}`;
    await Share.share({ message: url });
  };

  return (
    <View className="flex flex-row items-center gap-2">
      {/* {chat.usersToChats && (
        <Collab owner={user} users={chat.usersToChats} chat={chat}>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <UserPlus2 stroke={Colors[colorScheme ?? "dark"].text} size={18} />
          </Button>
        </Collab>
      )} */}

      <Button variant="ghost" size="icon" onPress={handleShare}>
        <Link2 stroke={Colors[colorScheme ?? "dark"].text} size={18} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onPress={async () => {
          // await makeStrategy(workspace.id);
        }}
      >
        <GemIcon stroke={Colors[colorScheme ?? "dark"].text} size={18} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onPress={async () => {
          // await deleteWorkspace(workspace.id);
          // router.push('/workspaces');
        }}
      >
        <Trash2 stroke={Colors[colorScheme ?? "dark"].text} size={18} />
      </Button>
    </View>
  );
}

function WorkspaceScreen({
  workspace,
  sources,
  chatId,
  messages,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  sources: StrippedDoc[];
  chatId: string;
  messages: ExtendedMessage[];
}) {
  const isOpen = useSharedValue(0);
  const colorScheme = useColorScheme();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: withSpring(isOpen.value ? "100%" : 0, {
        damping: 15,
        stiffness: 100,
      }),
      opacity: withTiming(isOpen.value, {
        duration: 200,
      }),
      //todo fix
      display: isOpen.value ? "flex" : "none",
    };
  });

  const toggleCollapsible = () => {
    isOpen.value = isOpen.value === 0 ? 1 : 0;
  };
  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <Button
          variant="ghost"
          onPress={toggleCollapsible}
          className="flex h-8 w-full flex-row justify-between rounded-full"
        >
          <HeaderTitle
            paths={[
              {
                title: workspace?.id ? workspace.name! : "workspaces",
              },
            ]}
          />

          <View className="flex-0">
            {isOpen.value === 1 ? (
              <ChevronUp size={20} color={Colors[colorScheme ?? "dark"].text} />
            ) : (
              <ChevronDown
                size={20}
                color={Colors[colorScheme ?? "dark"].text}
              />
            )}
          </View>
        </Button>
        {/* <Menu workspace={workspace} user={user} chat={chat} /> */}
      </View>

      {/* <View className="flex-1"> */}
      <Animated.View style={[animatedStyle]} className="overflow-hidden">
        <Plan workspace={workspace} sources={sources} />
      </Animated.View>

      {/* {workspace?.steps.length > 0 &&
          ["executing", "completed"].includes(workspace.status || "") && (
            <View className="mb-6">
              <Chat chatId={chatId} initialMessages={messages} />
            </View>
          )} */}
      <View className="flex-1">
        <Chat chatId={chatId} initialMessages={messages} />
      </View>
      {/* </View> */}
    </>
  );
}

export default function HomeScreen() {
  const { id } = useLocalSearchParams();
  const [workspace, setWorkspace] = useState<any>(null);
  const [sources, setSources] = useState<StrippedDoc[]>([]);
  const [chat, setChat] = useState<(ChatType & { rights: ChatRoles }) | null>(
    null,
  );
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);

  useEffect(() => {
    async function load() {
      // getChatDocs(id),

      setWorkspace(await getWorkspace(id as string));
      // setSources(sourcesData);
      setMessages(await get({ chatId: id as string }));
      // setChat(await getChat(id));
    }

    load();
  }, [id]);

  useSocketOn("workspace_completed", async () => {
    setWorkspace(await getWorkspace(id as string));
  });

  const onWorkspaceRevert = async () => {
    setWorkspace(await getWorkspace(id as string));
  };

  if (workspace?.result) {
    return (
      <WorkspaceResult
        initialWorkspace={workspace}
        onRevert={onWorkspaceRevert}
      />
    );
  }

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <Stack.Screen
        options={{
          headerTitle: `${id}`,
          headerBackTitle: "workspaces",
        }}
      />
      {workspace && (
        <WorkspaceScreen
          workspace={workspace}
          sources={sources}
          chatId={id as string}
          messages={messages}
        />
      )}
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </SafeAreaView>
  );
}
