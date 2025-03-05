import { LiteWorkflowBanner } from "@/components/banners/try-workflows";
import { rules } from "@/components/chat/markdown";
import { HeaderTitle } from "@/components/header-title";
import {
  deleteWorkflow,
  getWorkflows,
  makeStrategy,
  pinWorkflow,
} from "@/components/workflows/actions";
// import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import { Plan } from "@/components/workflows/plan";
import { useTranslations } from "@/lib/i18n/provider";
import {
  Ban,
  ChevronRight,
  GanttChart,
  Link,
  Loader2,
  Plus,
  Star,
  StarOff,
  X,
} from "@/lib/icons";
import { getSession } from "@/lib/session";
import { useSettings } from "@/lib/settings-provider";
import { useColorScheme } from "@/lib/useColorScheme";
import { useSocketOn } from "@/socket/client";
import { Message, Step, User, Workflow } from "@aleria/db";
import { useIsFocused } from "@react-navigation/native";
import { formatDuration, intervalToDuration } from "date-fns";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { groupBy } from "lodash";
import { useEffect, useState } from "react";
import { FlatList, Pressable, SafeAreaView, View } from "react-native";
import Markdown from "react-native-markdown-display";

function useGroupByDateTitle(workflows: Workflow[]) {
  const t = useTranslations();
  return groupBy(workflows, (workflow) => {
    const cleanTimestamp = workflow.createdAt; //.split("+")[0].replace(" ", "T");
    return t.formatDate(new Date(cleanTimestamp), "EEEE, MMM d");
  });
}

function WorkflowItem({
  user,
  workflow,
  onPin,
  onDelete,
  onMakeStrategy,
}: {
  user?: User;
  workflow: Workflow &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null };
  onPin: (id: string, isPinned: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const t = useTranslations();

  const icon = workflow.status ? IconByStatus[workflow.status] : null;
  const isShared = user?.id !== workflow?.userId;
  const { isDarkColorScheme } = useColorScheme();

  const handlePin = () => {
    onPin(workflow.id, !workflow.isPinned);
  };

  const actions: SwipeAction[] = [
    {
      icon: <Link className="text-white" size={18} />,
      backgroundColor: "#3B82F6",
      onPress: () => workflow.id && onMakeStrategy(workflow.id),
    },
    {
      icon: workflow.isPinned ? (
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
      onPress: () => workflow.id && onDelete(workflow.id),
    },
  ];

  return (
    <View className="mb-6">
      <SwipeableListItem
        key={workflow.id}
        id={workflow.id!}
        classNames="flex-row h-fit max-h-fit min-h-12 py-2"
        content={
          <Pressable
            onPress={() => router.push(`/workflows/${workflow.id}`)}
            className="flex-1"
          >
            <View className="flex-row items-center">
              <Text className="flex-1 text-4xl font-semibold">
                {workflow.name}
              </Text>
              {icon && <View className="mr-2 mt-1">{icon}</View>}
              {/* {isShared && (
                <Badge className="mx-1" variant="outline">
                  {t.shared}
                </Badge>
              )} */}
            </View>
            {workflow.result &&
              workflow.executeStart &&
              workflow.executeEnd && (
                <View className="mt-1 flex-row items-center">
                  <Text className="text-primary text-xl font-medium">
                    {t.completedIn}{" "}
                    {formatDuration(
                      intervalToDuration({
                        start: workflow.executeStart,
                        end: workflow.executeEnd,
                      }),
                    )
                      .replace(/minutes?/, "min")
                      .replace(/seconds?/, "sec")}
                  </Text>
                </View>
              )}
            {!workflow.result &&
              workflow.steps.length > 0 &&
              workflow.status !== "executing" && <Plan workflow={workflow} />}
            {workflow.tldr && workflow.status === "completed" && (
              <Text className="text-foreground mt-2 text-xl">
                {workflow.tldr}
              </Text>
            )}

            {workflow.content && (
              <View className="bg-muted/50 mt-2 rounded-3xl">
                <View className="bg-muted/20 relative flex h-32 w-max flex-col overflow-hidden overflow-x-auto rounded-3xl">
                  <LinearGradient
                    className="rounded-3xl"
                    colors={
                      isDarkColorScheme
                        ? ["#04061200", "#040612E6"]
                        : ["#f9f9f90f", "#f9f9f9"]
                    }
                    end={{ x: 0.5, y: 0.9 }}
                    //not wotking with tailwind
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 1,
                    }}
                    pointerEvents="none"
                  />

                  <View className="relative px-4">
                    <Markdown rules={rules}>
                      {getContentWithoutFunctionCall(workflow.content)}
                    </Markdown>
                  </View>
                </View>
              </View>
            )}
          </Pressable>
        }
        actions={actions}
        isEditable
        initialValue={workflow.name!}
      />
    </View>
  );
}

const IconByStatus = {
  pending: <ChevronRight size={22} className="text-foreground" />,
  planning: <GanttChart size={22} className="text-foreground" />,
  completed: <></>,
  failed: <Ban size={22} className="text-foreground" />,
  executing: (
    <View className="animate-spin">
      <Loader2 size={22} className="text-foreground" />
    </View>
  ),
} as const;

export default function WorkflowsScreen() {
  const [workflows, setWorkflows] = useState<
    (Workflow &
      Partial<Message> & { steps: Step[]; isPinned: boolean | null })[]
  >([]);
  const unpinnedWorkflows = workflows.filter(({ isPinned }) => !isPinned);

  const session = getSession();
  const t = useTranslations();
  const isFocused = useIsFocused();
  const { plan } = useSettings();

  if (plan === "lite") {
    return <LiteWorkflowBanner user={session?.user} />;
  }

  useEffect(() => {
    async function loadData() {
      setWorkflows(await getWorkflows());
    }
    loadData();
  }, [isFocused]);

  useSocketOn("workflow_created", async ({ userId }) => {
    setWorkflows(await getWorkflows());
  });

  useSocketOn("workflow_deleted", async () => {
    setWorkflows(await getWorkflows());
  });

  useSocketOn("workflow_completed", async () => {
    setWorkflows(await getWorkflows());
  });

  const handleCreateWorkflow = () => {
    router.push("/workflows/create/index");
  };

  const handleDeleteWorkflow = async (id: string) => {
    await deleteWorkflow(id);
    setWorkflows((current) => current.filter((workflow) => workflow.id !== id));
  };

  const handleMakeStrategy = async (id: string) => {
    await makeStrategy(id);
  };

  const handlePin = async (id: string, isPinned: boolean) => {
    await pinWorkflow(id, isPinned);
    setWorkflows((current) =>
      current?.map((workflow) =>
        workflow.id === id
          ? { ...workflow, isPinned: !workflow.isPinned }
          : workflow,
      ),
    );
    setWorkflows(await getWorkflows());
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 px-4">
        <View className="mb-2 w-full flex-row items-center justify-between">
          <HeaderTitle
            paths={[
              {
                title: t.workflows,
                href: "/workflows",
                className: "text-primary",
              },
              {
                title: t.templates,
                href: "/templates",
                className: "text-foreground",
              },
            ]}
          />
          <View className="flex-row">
            <Button
              variant="ghost"
              size="icon"
              onPress={() => {
                router.push("/(root)/(tabs)/workflows/pinned");
              }}
            >
              <Star size={20} className="text-foreground" />
            </Button>
            <Button variant="ghost" size="icon" onPress={handleCreateWorkflow}>
              <Plus size={24} className="text-foreground" />
            </Button>
          </View>
        </View>

        <FlatList
          className="flex-1"
          data={unpinnedWorkflows}
          renderItem={({ item: workflow }) => (
            <WorkflowItem
              key={workflow.id}
              user={session?.user}
              workflow={workflow}
              onPin={handlePin}
              onDelete={handleDeleteWorkflow}
              onMakeStrategy={handleMakeStrategy}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/g;
  return content.replace(pattern, "");
}
