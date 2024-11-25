import {
  deleteWorkspace,
  getWorkspace,
  makeStrategy,
  revertWorkspace,
} from "@/app/workspaces/actions";
import { rules } from "@/components/chat/markdown";
import { Button } from "@/components/ui/button";
import { Plan } from "@/components/workspaces/plan";
import { Colors } from "@/constants/Colors";
import { copyToClipboard } from "@/lib/utils";
import { Step, Workspace } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import { Copy, GemIcon, Link2, Trash2, Undo2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  initialWorkspace: Workspace & { steps: Step[] }[];
  onRevert: () => Promise<void>;
};

export default function WorkspaceResult({ initialWorkspace, onRevert }: Props) {
  const colorScheme = useColorScheme();
  const { id } = useLocalSearchParams();

  const textColor = Colors[colorScheme ?? "dark"].text;

  const [workspace, setWorkspace] = useState<
    (Workspace & { steps: Step[] }[]) | any
  >(initialWorkspace);

  useEffect(() => {
    async function load() {
      setWorkspace(await getWorkspace(id as string));
    }
    load();
  }, []);

  const handleCopyPublicLink = async () => {
    await copyToClipboard(`workspace/${workspace.id}`);
  };

  const handleRevert = async () => {
    await revertWorkspace(workspace.id);
    await onRevert();
  };

  if (!workspace) {
    return null;
  }

  return (
    <ScrollView className="flex-1 px-4 py-6">
      <SafeAreaView className="pb-4" edges={["bottom"]}>
        <View className="px-3">
          <Markdown rules={rules}>{workspace.result || ""}</Markdown>
        </View>

        <View className="w-full">
          <Plan workspace={workspace} />

          <Text className="text-foreground mb-8 pt-2 font-semibold">
            completed in:{" "}
            <Text className="text-primary">
              {formatDuration(
                intervalToDuration({
                  start: workspace.executeStart,
                  end: workspace.executeEnd,
                }),
                { format: ["minutes", "seconds"] },
              )}
            </Text>
          </Text>

          <View className="flex-col gap-2">
            <Button
              onPress={handleCopyPublicLink}
              className="flex-1 flex-row items-center justify-center gap-2 py-3"
            >
              <Link2 size={18} color="#052e16" />
              <Text className="text-primary-foreground">copy public link</Text>
            </Button>

            <Button
              onPress={() => copyToClipboard(workspace.result!)}
              className="flex-1 flex-row items-center justify-center gap-2 py-3"
              variant="outline"
            >
              <Copy size={18} color={textColor} />
              <Text className="text-foreground">copy result</Text>
            </Button>

            <Button
              onPress={handleRevert}
              className="flex-1 flex-row items-center justify-center gap-2"
              variant="outline"
            >
              <Undo2 size={16} color={textColor} />
              <Text className="text-foreground">revert</Text>
            </Button>

            <Button
              onPress={async () => await makeStrategy(workspace.id)}
              className="flex-1 flex-row items-center justify-center gap-2"
              variant="outline"
            >
              <GemIcon size={16} color={textColor} />
              <Text className="text-foreground">save as strategy</Text>
            </Button>

            <Button
              onPress={async () => await deleteWorkspace(workspace.id)}
              className="flex-1 flex-row items-center justify-center gap-2"
              variant="outline"
            >
              <Trash2 size={16} color={textColor} />
              <Text className="text-foreground">delete workspace</Text>
            </Button>
          </View>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
