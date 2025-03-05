import { ChevronForward } from "@/lib/icons";
import { PortalHost } from "@rn-primitives/portal";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { createWorkflow, getStrategies } from "@/components/workflows/actions";
import { useTranslations } from "@/lib/i18n/provider";
import { getSession } from "@/lib/session";
import { WorkflowStrategy } from "@aleria/db";
import { router, useLocalSearchParams } from "expo-router";

const CUSTOM_PORTAL_HOST_NAME = "create-workflow-modal";

const WorkflowCreationFlow = () => {
  const t = useTranslations();
  const session = getSession();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [workflowId, setWorkflowId] = useState<string>("");
  const [pending, setPending] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [strategies, setStrategies] = useState<WorkflowStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<
    { value: string; label: string } | undefined
  >();

  useEffect(() => {
    async function load() {
      const loadedStrategies: WorkflowStrategy[] = await getStrategies();
      setStrategies(loadedStrategies);

      if (id) {
        const matchingStrategy = loadedStrategies.find(
          (strategy) => strategy.id === id,
        );
        if (matchingStrategy) {
          setSelectedStrategy({
            value: matchingStrategy.id,
            label: matchingStrategy.name,
          });
        }
      }
    }
    load();
  }, [id]);

  const handleStrategyChange = (
    option: { value: string; label: string } | undefined,
  ) => {
    setSelectedStrategy(option);
  };

  const handleCreateWorkflow = async () => {
    setPending(true);
    const workflow = await createWorkflow({
      prompt,
      strategyId:
        selectedStrategy?.value === "generic"
          ? undefined
          : selectedStrategy?.value,
    });
    setPending(false);

    if (workflow) {
      setWorkflowId(workflow.id);

      router.push({
        pathname: "/(root)/workflows/create/[id]/sources",
        params: {
          id: workflow.id,
        },
      });
    }
  };

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <View className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
          className="flex h-full flex-col items-center justify-center gap-2 pb-8"
        >
          {strategies.length > 0 && (
            <Select
              value={selectedStrategy}
              onValueChange={handleStrategyChange}
            >
              <SelectTrigger className="w-auto max-w-[90vw] gap-1 border-0 p-0.5">
                <SelectValue
                  className="text-foreground"
                  placeholder="with template..."
                />
              </SelectTrigger>
              <SelectContent
                className="max-w-[90vw]"
                portalHost={CUSTOM_PORTAL_HOST_NAME}
              >
                <SelectItem value="generic" label="with template...">
                  {t.withStrategy}
                </SelectItem>
                {strategies.map((strategy) => (
                  <SelectItem
                    key={strategy.id}
                    value={strategy.id}
                    label={strategy.name}
                  >
                    {strategy.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Textarea
            className="border-0 text-center !text-4xl font-semibold"
            placeholder={t.slogan}
            value={prompt}
            onChangeText={setPrompt}
            multiline={true}
            numberOfLines={2}
          />

          <View>
            <Button
              size="lg"
              className="flex flex-row items-center justify-center rounded-full"
              onPress={handleCreateWorkflow}
              disabled={pending}
            >
              {pending ? (
                <ActivityIndicator color="#11181C" />
              ) : (
                <>
                  <Text className="mr-2">{t.button}</Text>
                  <ChevronForward color="#11181C" size={18} />
                </>
              )}
            </Button>
          </View>
        </KeyboardAvoidingView>
      </View>
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </SafeAreaView>
  );
};

export default WorkflowCreationFlow;
