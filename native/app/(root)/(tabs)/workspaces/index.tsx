import {
  deleteWorkspace,
  getWorkspaces,
  makeStrategy,
} from "@/app/workspaces/actions";
import { LiteWorkspaceBanner } from "@/components/banners/workspaces-lite";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { SwipeableListItem, SwipeAction } from "@/components/ui/swipeable";
import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { GemIcon, Plus, X } from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { useSocketOn } from "@/socket/client";
import { Workspace } from "@aleria/db";
import { Href, Link, router } from "expo-router";
import { groupBy } from "lodash";
import { useEffect, useState } from "react";
import { FlatList, SafeAreaView, View } from "react-native";

function useGroupByDateTitle(workspaces: Workspace[]) {
  const t = useTranslations();
  return groupBy(workspaces, (workspace) => {
    const cleanTimestamp = workspace.createdAt; //.split("+")[0].replace(" ", "T");
    return t.formatDate(new Date(cleanTimestamp), "EEEE, MMM d");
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
  const { subscription } = useSettings();

  const groupedWorkspaces = useGroupByDateTitle(workspaces);

  if (subscription === "lite") {
    return <LiteWorkspaceBanner />;
  }

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: t.workspaces,
            },
          ]}
        />

        <Button variant="ghost" size="icon" onPress={onCreateWorkspace}>
          <Plus className="text-foreground" size={24} />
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
                    icon: <GemIcon className="text-white" size={18} />,
                    backgroundColor: "#EAB308",
                    onPress: () => workspace.id && onMakeStrategy(workspace.id),
                  },
                  {
                    icon: <X className="text-white" size={18} />,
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
                        className="text-foreground mt-[2] line-clamp-1 flex-1 text-ellipsis text-left text-lg"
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
