import {
  deleteWorkspace,
  getWorkspaces,
  makeStrategy,
} from "@/app/workspaces/actions";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { Colors } from "@/constants/Colors";
import { cn } from "@/lib/utils";
import { useSocketOn } from "@/socket/client";
import { Workspace } from "@aleria/db";
import { Href, Link, router } from "expo-router";
import { groupBy } from "lodash";
import { Check, GemIcon, Pen, Plus, X } from "lucide-react-native";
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

function Item({
  workspace,
  onDeleteWorkspace,
  onUpdateName,
  onMakeStrategy,
}: {
  workspace: Workspace;
  onDeleteWorkspace: (id: string) => Promise<void>;
  onUpdateName: (id: string, name: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(workspace.name!);
  const colorScheme = useColorScheme();

  async function handleUpdateName() {
    if (workspace.id) {
      await onUpdateName(workspace.id, name!);
      setEdit(false);
    }
  }

  return (
    <View
      key={workspace.id}
      className={cn("group flex justify-between rounded-md")}
    >
      {edit ? (
        <View className="flex flex-row items-center gap-2">
          <Input
            value={name}
            onChangeText={setName}
            autoFocus
            className="bg-muted/50 flex-1 rounded-md border-0 border-transparent px-0 text-lg leading-[1] ring-0 focus:border-transparent focus:ring-0"
          />
          <Button size="icon" variant="ghost" onPress={handleUpdateName}>
            <Check size={18} stroke="#9999A1" />
          </Button>
        </View>
      ) : (
        <View className="flex max-h-12 w-full flex-row justify-between py-2 pt-[9]">
          <Link
            push
            href={`/workspaces/${workspace.id}` as Href<string | object>}
            className="text-foreground flex-1 text-lg"
          >
            {workspace.name}
          </Link>
          <View className="text-muted-foreground/50 flex flex-row items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onPress={() => setEdit(true)}
            >
              <Pen stroke="#9999A1" size={18} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onPress={() => workspace.id && onMakeStrategy(workspace.id)}
            >
              <GemIcon stroke="#9999A1" size={18} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9"
              onPress={() => workspace.id && onDeleteWorkspace(workspace.id)}
            >
              <X stroke="#9999A1" size={18} />
            </Button>
          </View>
        </View>
      )}
    </View>
  );
}

function WorkspaceList({
  workspaces,
  onCreateWorkspace,
  onDeleteWorkspace,
  onUpdateName,
  onMakeStrategy,
}: {
  workspaces: Workspace[];
  onCreateWorkspace: () => Promise<void>;
  onDeleteWorkspace: (id: string) => Promise<void>;
  onUpdateName: (id: string, name: string) => Promise<void>;
  onMakeStrategy: (id: string) => Promise<void>;
}) {
  const colorScheme = useColorScheme();
  const groupedWorkspaces = useGroupByDateTitle(workspaces);

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: "workspaces",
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
              <Text className="text-muted-foreground mb-1 px-1 text-lg font-semibold">
                {key}
              </Text>
              {workspaces.map((workspace) => (
                <Item
                  key={workspace.id}
                  workspace={workspace}
                  onDeleteWorkspace={onDeleteWorkspace}
                  onUpdateName={onUpdateName}
                  onMakeStrategy={onMakeStrategy}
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

  const handleDeleteWorkspace = async (id: string) => {
    await deleteWorkspace(id);
    setWorkspaces((current) =>
      current?.filter((workspace) => workspace.id !== id),
    );
  };

  const handleUpdateName = async (id: string, newName: string) => {
    setWorkspaces((current) => {
      if (!current) return current;
      return current.map((w) => (w.id === id ? { ...w, name: newName } : w));
    });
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
            onUpdateName={handleUpdateName}
            onMakeStrategy={handleMakeStrategy}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
