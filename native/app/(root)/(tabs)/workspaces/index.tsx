import {
  deleteWorkspace,
  getWorkspaces,
  makeStrategy,
} from "@/app/workspaces/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { useTranslations } from "@/lib/i18n/provider";
import { useSocketOn } from "@/socket/client";
import { Workspace } from "@aleria/db";
import { Href, Link, router } from "expo-router";
import { groupBy } from "lodash";
import { GemIcon, Plus, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { FlatList, SafeAreaView, useColorScheme, View } from "react-native";

function useGroupByDateTitle(workspaces: Workspace[]) {
  return groupBy(workspaces, (workspace) => {
    const cleanTimestamp = workspace.createdAt; //.split("+")[0].replace(" ", "T");
    return new Date(cleanTimestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      weekday: "long",
    });
  });
}

function WorkspaceList({
  workspaces,
  onCreateWorkspace,
  onDeleteWorkspace,
  onMakeStrategy,
}: {
  workspaces: Workspace[];
  onCreateWorkspace: () => Promise<void>;
  onDeleteWorkspace: (id: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const t = useTranslations();

  const colorScheme = useColorScheme();
  const groupedWorkspaces = useGroupByDateTitle(workspaces);

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: t.menu.workspaces,
            },
          ]}
        />

        <Button
          variant="ghost"
          size="icon"
          onPress={onCreateWorkspace}
          className="text-primary"
        >
          <Plus stroke={Colors[colorScheme ?? "dark"].text} size={24} />
        </Button>
      </View>
      <FlatList
        className="flex-1"
        data={Object.entries(groupedWorkspaces)}
        renderItem={({ item: [key, workspaces] }) => {
          return (
            <View className="mb-7">
              <Text className="text-muted-foreground text-lg font-semibold">
                {key}
              </Text>
              {workspaces.map((workspace) => {
                const actions: SwipeAction[] = [
                  {
                    icon: <GemIcon color="white" size={18} />,
                    backgroundColor: "#EAB308",
                    onPress: () => workspace.id && onMakeStrategy(workspace.id),
                  },
                  {
                    icon: <X color="white" size={18} />,
                    backgroundColor: "#EF4444",
                    onPress: () =>
                      workspace.id && onDeleteWorkspace(workspace.id),
                  },
                ];

                return (
                  <SwipeableListItem
                    key={workspace.id}
                    id={workspace.id!}
                    content={
                      <Link
                        push
                        href={
                          `/workspaces/${workspace.id}` as Href<string | object>
                        }
                        className="text-foreground mt-[2] line-clamp-1 flex-1 text-ellipsis text-lg"
                      >
                        {workspace.name}
                      </Link>
                    }
                    actions={actions}
                    isEditable
                    initialValue={workspace.name!}
                  />
                );
              })}
            </View>
          );
        }}
        contentContainerClassName="px-3"
      />
    </>
  );
}

export default function HomeScreen() {
  const [workspaces, setWorkspaces] = useState<any[] | undefined>(undefined);

  useEffect(() => {
    async function load() {
      setWorkspaces(await getWorkspaces());
    }
    load();
  }, []);

  useSocketOn("workspace_created", async ({ userId }) => {
    setWorkspaces(await getWorkspaces());
  });

  useSocketOn("workspace_deleted", async () => {
    setWorkspaces(await getWorkspaces());
  });

  const handleDeleteWorkspace = async (id: string) => {
    await deleteWorkspace(id);
    setWorkspaces((current) =>
      current?.filter((workspace) => workspace.id !== id),
    );
  };

  const handleMakeStrategy = async (id: string) => {
    await makeStrategy(id);
  };

  const handleCreateWorkspace = async () => {
    router.push({
      pathname: "/workspaces/create",
      // params: {
      //   id: event.id,
      //   title: event.title,
      // },
    });
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1">
        {workspaces && (
          <WorkspaceList
            workspaces={workspaces}
            onCreateWorkspace={handleCreateWorkspace}
            onDeleteWorkspace={handleDeleteWorkspace}
            onMakeStrategy={handleMakeStrategy}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
