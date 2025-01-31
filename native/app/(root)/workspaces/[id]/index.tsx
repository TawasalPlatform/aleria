import { get } from "@/app/messages/actions";
import { getWorkspace } from "@/app/workspaces/actions";
import { Chat } from "@/components/chat";
import { Button } from "@/components/ui/button";
import { Plan } from "@/components/workspaces/plan";
import { GemIcon, Link2, Trash2 } from "@/lib/icons";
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
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import { Alert } from "@/components/chat/alert";
// import { Collab } from "@/components/collab";
// import { SelectProvider } from "@/lib/chat/select";
import { getChat, getChatDocs } from "@/app/chats/actions";
import { Text } from "@/components/ui/text";
import Sources from "@/components/workspaces/sources";
import { useTranslations } from "@/lib/i18n/provider";
import { useSocketOn } from "@/socket/client";
import * as Accordion from "@rn-primitives/accordion";
import { Stack } from "expo-router";
import WorkspaceResult from "./result";

function Menu({
  workspace,
  user,
  chat,
}: {
  workspace: WorkspaceType & { steps: Step[] };
  user: User;
  chat: ChatType & { rights: ChatRoles };
}) {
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
            <UserPlus2 className="text-primary" size={18} />
          </Button>
        </Collab>
      )} */}

      <Button variant="ghost" size="icon" onPress={handleShare}>
        <Link2 className="text-foreground" size={18} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onPress={async () => {
          // await makeStrategy(workspace.id);
        }}
      >
        <GemIcon className="text-foreground" size={18} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onPress={async () => {
          // await deleteWorkspace(workspace.id);
          // router.push('/workspaces');
        }}
      >
        <Trash2 className="text-foreground" size={18} />
      </Button>
    </View>
  );
}

export default function WorkspaceScreen() {
  const t = useTranslations();
  const { id } = useLocalSearchParams() as { id: string };
  const [workspace, setWorkspace] = useState<
    (WorkspaceType & { steps: Step[] }[]) | any
  >();
  const [sources, setSources] = useState<StrippedDoc[] | undefined>([]);
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [chat, setChat] = useState<ChatType | undefined>();

  useEffect(() => {
    async function load() {
      setChat(await getChat(id));
    }
    load();
  }, [id]);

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

  const onWorkspaceExecute = async () => {
    setWorkspace(await getWorkspace(id));
    setMessages(await get({ chatId: id }));
  };

  if (workspace?.result) {
    return (
      <WorkspaceResult
        initialWorkspace={workspace}
        onRevert={onWorkspaceRevert}
      />
    );
  }

  if (workspace) {
    const isOpened = workspace?.status !== "executing";

    return (
      <SafeAreaView className="h-full flex-col" edges={["bottom"]}>
        <Stack.Screen
          options={{
            headerTitle: workspace?.name as string,
          }}
        />

        <View className="mb-2 flex w-full px-3">
          <Accordion.Root
            type="multiple"
            collapsible
            defaultValue={isOpened ? ["plan", "sources"] : []}
          >
            <Accordion.Item value="plan">
              <Accordion.Trigger>
                <Text className="mb-1 text-2xl font-medium">plan →</Text>
              </Accordion.Trigger>
              <Accordion.Content>
                <Plan workspace={workspace} onExecute={onWorkspaceExecute} />
              </Accordion.Content>
            </Accordion.Item>
            {sources && sources?.length > 0 && (
              <Accordion.Item value="sources">
                <Accordion.Trigger>
                  <Text className="mb-1 text-2xl font-medium">sources →</Text>
                </Accordion.Trigger>
                <Accordion.Content>
                  <Sources sources={sources} />
                </Accordion.Content>
              </Accordion.Item>
            )}
          </Accordion.Root>
        </View>

        {workspace.status === "executing" && (
          <Chat chatId={id} initialMessages={messages} chatKind={chat?.kind} />
        )}
      </SafeAreaView>
    );
  }
}
