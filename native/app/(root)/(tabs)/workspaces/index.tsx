import {
  deleteWorkspace,
  getWorkspaces,
  makeStrategy,
  pinWorkspace,
} from "@/app/workspaces/actions";
import { LiteWorkspaceBanner } from "@/components/banners/workspaces-lite";
import { rules } from "@/components/chat/markdown";
import { HeaderTitle } from "@/components/header-title";
// import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import { Plan } from "@/components/workspaces/plan";
import { useTranslations } from "@/lib/i18n/provider";
import {
  Ban,
  Check,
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
import { Message, Step, User, Workspace } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { groupBy } from "lodash";
import { useEffect, useState } from "react";
import { FlatList, Pressable, SafeAreaView, View } from "react-native";
import Markdown from "react-native-markdown-display";

function useGroupByDateTitle(workspaces: Workspace[]) {
  const t = useTranslations();
  return groupBy(workspaces, (workspace) => {
    const cleanTimestamp = workspace.createdAt; //.split("+")[0].replace(" ", "T");
    return t.formatDate(new Date(cleanTimestamp), "EEEE, MMM d");
  });
}

function WorkspaceItem({
  user,
  workspace,
  onPin,
  onDelete,
  onMakeStrategy,
}: {
  user?: User;
  workspace: Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null };
  onPin: (id: string, isPinned: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const t = useTranslations();
  const { subscription } = useSettings();

  const icon = workspace.status ? IconByStatus[workspace.status] : null;
  const isShared = user?.id !== workspace?.userId;
  const { isDarkColorScheme } = useColorScheme();

  const handlePin = () => {
    onPin(workspace.id, !workspace.isPinned);
  };

  const actions: SwipeAction[] = [
    {
      icon: <Link className="text-white" size={18} />,
      backgroundColor: "#3B82F6",
      onPress: () => workspace.id && onMakeStrategy(workspace.id),
    },
    {
      icon: workspace.isPinned ? (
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
      onPress: () => workspace.id && onDelete(workspace.id),
    },
  ];

  if (subscription === "lite") {
    return <LiteWorkspaceBanner />;
  }

  return (
    <View className="mb-6">
      <SwipeableListItem
        key={workspace.id}
        id={workspace.id!}
        classNames="flex-row h-fit max-h-fit min-h-12 py-2"
        content={
          <Pressable
            onPress={() => router.push(`/workspaces/${workspace.id}`)}
            className="flex-1"
          >
            <View className="flex-row items-center">
              <Text className="flex-1 text-4xl font-semibold">
                {workspace.name}
              </Text>
              {icon && <View className="mr-2 mt-1">{icon}</View>}
              {/* {isShared && (
                <Badge className="mx-1" variant="outline">
                  {t.shared}
                </Badge>
              )} */}
            </View>
            {workspace.result &&
              workspace.executeStart &&
              workspace.executeEnd && (
                <View className="mt-1 flex-row items-center">
                  <Check size={18} className="text-primary" />
                  <Text className="text-primary ml-1 font-medium">
                    {t.completedIn}{" "}
                    {formatDuration(
                      intervalToDuration({
                        start: workspace.executeStart,
                        end: workspace.executeEnd,
                      }),
                    )
                      .replace(/minutes?/, "min")
                      .replace(/seconds?/, "sec")}
                  </Text>
                </View>
              )}
            {!workspace.result &&
              workspace.steps.length > 0 &&
              workspace.status !== "executing" && (
                <Plan workspace={workspace} />
              )}
            {workspace.tldr && workspace.status === "completed" && (
              <View className="mt-2">
                <Text className="text-base">{workspace.tldr}</Text>
              </View>
            )}

            {workspace.content && (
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

                  <View className="relative px-6 py-4">
                    <Markdown rules={rules}>
                      {getContentWithoutFunctionCall(workspace.content)}
                    </Markdown>
                  </View>
                </View>
              </View>
            )}
          </Pressable>
        }
        actions={actions}
        isEditable
        initialValue={workspace.name!}
      />
    </View>
  );
}

function WorkspaceList({
  workspaces,
  onPin,
  onDelete,
  onMakeStrategy,
}: {
  workspaces: (Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null })[];
  onPin: (id: string, isPinned: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const t = useTranslations();
  const session = getSession();

  const pinnedWorkspaces = workspaces.filter(({ isPinned }) => !!isPinned);
  const unpinnedWorkspaces = workspaces.filter(({ isPinned }) => !isPinned);

  const sections = [
    { title: "pinned", data: pinnedWorkspaces },
    { title: "workspaces", data: unpinnedWorkspaces },
  ].filter((section) => section.data.length > 0);

  return (
    <FlatList
      className="flex-1"
      data={sections}
      renderItem={({ item: { title, data } }) => (
        <View className="mb-6">
          <View className="mb-1 flex flex-row items-center gap-1">
            {title === "pinned" ? (
              <>
                <Star stroke="#eab308" size={20} />
                <Text className="text-lg font-semibold text-yellow-500">
                  {t.pinned}
                </Text>
              </>
            ) : (
              <Text className="text-muted-foreground text-lg font-semibold">
                {t.workspaces}
              </Text>
            )}
          </View>
          {data.map((workspace) => (
            <WorkspaceItem
              key={workspace.id}
              user={session?.user}
              workspace={workspace}
              onPin={onPin}
              onDelete={onDelete}
              onMakeStrategy={onMakeStrategy}
            />
          ))}
        </View>
      )}
      keyExtractor={(item) => item.title}
    />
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

export default function WorkspacesScreen() {
  const [workspaces, setWorkspaces] = useState<
    (Workspace &
      Partial<Message> & { steps: Step[]; isPinned: boolean | null })[]
  >([]);
  const session = getSession();
  const t = useTranslations();

  useEffect(() => {
    async function loadData() {
      setWorkspaces(await getWorkspaces());
    }
    loadData();
  }, []);

  useSocketOn("workspace_created", async ({ userId }) => {
    setWorkspaces(await getWorkspaces());
  });

  useSocketOn("workspace_deleted", async () => {
    setWorkspaces(await getWorkspaces());
  });

  useSocketOn("workspace_completed", async () => {
    setWorkspaces(await getWorkspaces());
  });

  const handleCreateWorkspace = () => {
    router.push("/workspaces/create/index");
  };

  const handleDeleteWorkspace = async (id: string) => {
    await deleteWorkspace(id);
    setWorkspaces((current) =>
      current.filter((workspace) => workspace.id !== id),
    );
  };

  const handleMakeStrategy = async (id: string) => {
    await makeStrategy(id);
  };

  const handlePin = async (id: string, isPinned: boolean) => {
    await pinWorkspace(id, isPinned);
    setWorkspaces((current) =>
      current?.map((workspace) =>
        workspace.id === id
          ? { ...workspace, isPinned: !workspace.isPinned }
          : workspace,
      ),
    );
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 px-4">
        <View className="mb-2 w-full flex-row items-center justify-between">
          <HeaderTitle
            paths={[
              {
                title: t.workspaces,
                href: "/workspaces",
                className: "text-primary",
              },
              {
                title: t.templates,
                href: "/templates",
                className: "text-foreground",
              },
            ]}
          />
          <Button variant="ghost" size="icon" onPress={handleCreateWorkspace}>
            <Plus size={24} className="text-foreground" />
          </Button>
        </View>

        <WorkspaceList
          workspaces={workspaces}
          onPin={handlePin}
          onDelete={handleDeleteWorkspace}
          onMakeStrategy={handleMakeStrategy}
        />
      </View>
    </SafeAreaView>
  );
}

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/g;
  return content.replace(pattern, "");
}
