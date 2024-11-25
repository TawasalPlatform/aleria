import { createWorkspace, getStrategies } from "@/app/workspaces/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { WorkspaceStrategy } from "@aleria/db";
import { PortalHost } from "@rn-primitives/portal";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

const CUSTOM_PORTAL_HOST_NAME = "create-workspace-modal";

type Option =
  | {
      value: string;
      label: string;
    }
  | undefined;

export default function CreateWorkspaceModal() {
  const [prompt, setPrompt] = useState("");
  const [selectedStrategy, setSelectedStrategy] = useState<
    Option | undefined
  >();

  const [strategies, setStrategies] = useState<WorkspaceStrategy[]>([]);

  useEffect(() => {
    async function load() {
      setStrategies(await getStrategies());
    }
    load();
  }, []);

  async function handleCreateWorkspace() {
    const workspace = await createWorkspace({
      prompt,
      strategyId:
        selectedStrategy?.value === "generic"
          ? undefined
          : selectedStrategy?.value,
    });

    router.push({
      pathname: `/workspaces/${workspace.id}/sources`,
    });
  }

  const handleStrategyChange = (option: Option) => {
    setSelectedStrategy(option);
  };

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <View className="flex-1">
        <View className="flex h-full flex-col items-center justify-center gap-2 pb-8">
          {strategies.length > 0 && (
            <Select
              value={selectedStrategy}
              onValueChange={handleStrategyChange}
            >
              <SelectTrigger className="w-auto max-w-[90vw] gap-1 border-0 p-0.5">
                <SelectValue
                  className="text-foreground"
                  placeholder="Create with Strategy"
                />
              </SelectTrigger>
              <SelectContent
                className="max-w-[90vw]"
                portalHost={CUSTOM_PORTAL_HOST_NAME}
              >
                <SelectItem value={"generic"} label="Create with Strategy">
                  Create With Strategy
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

          <Input
            className="border-0 !text-4xl"
            placeholder="what will we build today?"
            value={prompt}
            onChangeText={setPrompt}
          />

          {/* <TextArea
            value={prompt}
            onChangeText={setPrompt}
            autoFocus
            multiline
            className="text-primary min-h-24 w-full border-none px-0 text-center text-4xl font-semibold"
            placeholder="what's your plan?"
          /> */}
        </View>

        <View className="mt-auto flex items-center justify-center pb-4">
          <Button
            size="lg"
            className="flex flex-row items-center justify-center rounded-full"
            onPress={handleCreateWorkspace}
          >
            <Text className="mr-2">let's build</Text>
            <ChevronRight color="#11181C" size={18} />
          </Button>
        </View>
      </View>
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </SafeAreaView>
  );
}
