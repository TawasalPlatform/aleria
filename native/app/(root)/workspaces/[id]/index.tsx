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
import { Stack, useLocalSearchParams } from "expo-router";
import { GemIcon, Link2, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import { Alert } from "@/components/chat/alert";
// import { Collab } from "@/components/collab";
// import { SelectProvider } from "@/lib/chat/select";
import { getChatDocs } from "@/app/chats/actions";
import Sources from "@/components/workspaces/sources";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { useSocketOn } from "@/socket/client";
import { useColorScheme } from "react-native";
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

export default function HomeScreen() {
  const t = useTranslations();
  const { id } = useLocalSearchParams() as { id: string };
  const [workspace, setWorkspace] = useState<any>(null);
  const [sources, setSources] = useState<StrippedDoc[] | undefined>([]);
  const [chat, setChat] = useState<(ChatType & { rights: ChatRoles }) | null>(
    null,
  );
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);

  useEffect(() => {
    async function load() {
      setWorkspace(await getWorkspace(id));
      setSources(await getChatDocs(id));
      setMessages(await get({ chatId: id }));
    }

    load();
  }, [id]);

  useSocketOn("workspace_completed", async () => {
    setWorkspace(await getWorkspace(id));
  });

  const onWorkspaceRevert = async () => {
    setWorkspace(await getWorkspace(id));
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
    <SafeAreaView className="h-full flex-col justify-center" edges={["bottom"]}>
      {workspace && (
        <>
          <Stack.Screen
            options={{
              headerTitle: workspace?.name,
              headerBackTitle: "workspaces",
            }}
          />
          <View className="mb-2 flex w-full flex-col justify-center px-3">
            <Plan workspace={workspace} sources={sources} />
            {sources && <Sources sources={sources} />}
          </View>

          {workspace.status === "executing" && (
            <Chat chatId={id} initialMessages={messages} />
          )}
        </>
      )}
    </SafeAreaView>
  );
}
