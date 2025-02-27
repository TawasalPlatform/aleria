import { Chat } from "@/components/chat";
import { get } from "@/components/chat/actions";
import { Button } from "@/components/ui/button";
import { Plan } from "@/components/workflows/plan";
import { GemIcon, Link2, Trash2 } from "@/lib/icons";
import {
  // addStep,
  ChatRoles,
  Chat as ChatType,
  ExtendedMessage,
  Step,
  StrippedDoc,
  User,
  Workflow as WorkflowType,
} from "@aleria/db";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// import { Alert } from "@/components/chat/alert";
// import { Collab } from "@/components/collab";
// import { SelectProvider } from "@/lib/chat/select";
import { getChat, getChatDocs } from "@/components/chat/actions";
import { Text } from "@/components/ui/text";
import { getWorkflow } from "@/components/workflows/actions";
import Sources from "@/components/workflows/sources";
import { useTranslations } from "@/lib/i18n/provider";
import { useSocketOn } from "@/socket/client";
import * as Accordion from "@rn-primitives/accordion";
import { Stack } from "expo-router";
import WorkflowResult from "./result";

function Menu({
  workflow,
  user,
  chat,
}: {
  workflow: WorkflowType & { steps: Step[] };
  user: User;
  chat: ChatType & { rights: ChatRoles };
}) {
  if (user?.id !== chat.userId) return null;

  const handleShare = async () => {
    const url = `workflow/${workflow.id}`;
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
          // await makeStrategy(workflow.id);
        }}
      >
        <GemIcon className="text-foreground" size={18} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onPress={async () => {
          // await deleteWorkflow(workflow.id);
          // router.push('/workflows');
        }}
      >
        <Trash2 className="text-foreground" size={18} />
      </Button>
    </View>
  );
}

export default function WorkflowScreen() {
  const t = useTranslations();
  const { id } = useLocalSearchParams() as { id: string };
  const [workflow, setWorkflow] = useState<
    (WorkflowType & { steps: Step[] }[]) | any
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
      setWorkflow(await getWorkflow(id));
      setSources(await getChatDocs(id));
      setMessages(await get({ chatId: id }));
    }

    load();
  }, [id]);

  useSocketOn("workflow_completed", async () => {
    setWorkflow(await getWorkflow(id));
  });

  const onWorkflowRevert = async () => {
    setWorkflow(await getWorkflow(id));
  };

  const onWorkflowExecute = async () => {
    setWorkflow(await getWorkflow(id));
    setMessages(await get({ chatId: id }));
  };

  if (workflow?.result) {
    return (
      <WorkflowResult initialWorkflow={workflow} onRevert={onWorkflowRevert} />
    );
  }

  if (workflow) {
    const isOpened = workflow?.status !== "executing";

    return (
      <SafeAreaView className="h-full flex-col" edges={["bottom"]}>
        <Stack.Screen
          options={{
            headerTitle: workflow?.name as string,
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
                <Plan workflow={workflow} onExecute={onWorkflowExecute} />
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

        {workflow.status === "executing" && (
          <Chat chatId={id} initialMessages={messages} chatKind={chat?.kind} />
        )}
      </SafeAreaView>
    );
  }
}
