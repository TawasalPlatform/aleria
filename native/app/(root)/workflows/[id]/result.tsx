import { rules } from "@/components/chat/markdown";
import { Button } from "@/components/ui/button";
import {
  deleteWorkflow,
  getWorkflow,
  makeStrategy,
  revertWorkflow,
} from "@/components/workflows/actions";
import { useTranslations } from "@/lib/i18n/provider";
import { Copy, GemIcon, Link2, Trash2, Undo2 } from "@/lib/icons";
import { copyToClipboard } from "@/lib/utils";
import { Step, Workflow } from "@aleria/db";
import { formatDuration, intervalToDuration } from "date-fns";
import * as Linking from "expo-linking";
import { router, Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  initialWorkflow: Workflow & { steps: Step[] }[];
  onRevert: () => Promise<void>;
};

export default function WorkflowResult({ initialWorkflow, onRevert }: Props) {
  const t = useTranslations();

  const { id } = useLocalSearchParams();

  const [workflow, setWorkflow] = useState<
    (Workflow & { steps: Step[] }[]) | any
  >(initialWorkflow);

  useEffect(() => {
    async function load() {
      setWorkflow(await getWorkflow(id as string));
    }
    load();
  }, []);

  const handleCopyPublicLink = async () => {
    const url = Linking.createURL(`workflows/${id}`);
    await copyToClipboard(url);
  };

  const handleRevert = async () => {
    await revertWorkflow(workflow.id);
    await onRevert();
    router.push({
      pathname: "/workflows/[id]",
      params: {
        id: id as string,
      },
    });
  };

  const handleDelete = async () => {
    await deleteWorkflow(workflow.id);
    router.back();
  };

  if (!workflow) {
    return null;
  }

  return (
    <ScrollView className="flex-1 px-2">
      <Stack.Screen
        options={{
          headerTitle: workflow?.name as string,
          headerBackTitle: t.workflows,
        }}
      />

      <SafeAreaView className="py-2 pb-4" edges={["bottom"]}>
        <Text className="text-primary mb-2 text-xl">
          completed in{" "}
          {formatDuration(
            intervalToDuration({
              start: workflow.executeStart,
              end: workflow.executeEnd,
            }),
            { format: ["minutes", "seconds"] },
          )}
        </Text>

        <Markdown rules={rules}>{workflow.result || ""}</Markdown>

        <View className="flex-col gap-2">
          <Button
            onPress={handleCopyPublicLink}
            className="flex-1 flex-row items-center justify-center gap-2 py-3"
          >
            <Link2 size={18} color="#052e16" />
            <Text className="text-primary-foreground">{t.copyPublicLink}</Text>
          </Button>

          <Button
            onPress={() => copyToClipboard(workflow.result!)}
            className="flex-1 flex-row items-center justify-center gap-2 py-3"
            variant="outline"
          >
            <Copy size={18} className="text-foreground" />
            <Text className="text-foreground">{t.copyResult}</Text>
          </Button>

          <Button
            onPress={handleRevert}
            className="flex-1 flex-row items-center justify-center gap-2"
            variant="outline"
          >
            <Undo2 size={16} className="text-foreground" />
            <Text className="text-foreground">{t.revert}</Text>
          </Button>

          <Button
            onPress={async () => await makeStrategy(workflow.id)}
            className="flex-1 flex-row items-center justify-center gap-2"
            variant="outline"
          >
            <GemIcon size={16} className="text-foreground" />
            <Text className="text-foreground">{t.saveAsStrategy}</Text>
          </Button>

          <Button
            onPress={handleDelete}
            className="flex-1 flex-row items-center justify-center gap-2"
            variant="outline"
          >
            <Trash2 size={16} className="text-foreground" />
            <Text className="text-foreground">{t.delete}</Text>
          </Button>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
