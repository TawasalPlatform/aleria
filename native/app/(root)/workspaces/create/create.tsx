import { PortalHost } from "@rn-primitives/portal";
import { ChevronRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";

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
import { useTranslations } from "@/lib/i18n/provider";
import { getSession } from "@/lib/session";
import { WorkspaceStrategy } from "@aleria/db";
import { router } from "expo-router";

const CUSTOM_PORTAL_HOST_NAME = "create-workspace-modal";

const WorkspaceCreationFlow = () => {
  const t = useTranslations();
  const session = getSession();

  const [workspaceId, setWorkspaceId] = useState<string>("");

  const [pending, setPending] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [height, setHeight] = useState(70);
  const [strategies, setStrategies] = useState<WorkspaceStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<
    { value: string; label: string } | undefined
  >();

  useEffect(() => {
    async function load() {
      setStrategies(await getStrategies());
    }
    load();
  }, []);

  const handleStrategyChange = (
    option: { value: string; label: string } | undefined,
  ) => {
    setSelectedStrategy(option);
  };

  const handleCreateWorkspace = async () => {
    setPending(true);
    const workspace = await createWorkspace({
      prompt,
      strategyId:
        selectedStrategy?.value === "generic"
          ? undefined
          : selectedStrategy?.value,
    });
    setPending(false);
    setWorkspaceId(workspace.id);

    router.push({
      pathname: "/workspaces/create/sources",
      params: { id: workspace.id },
    });
  };

  return (
    <SafeAreaView className="h-full" edges={["bottom"]}>
      <View className="flex-1">
        <View className="flex h-full flex-col items-center justify-center gap-2 pb-8">
          {/* <Text>sosi hui</Text> */}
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
                <SelectItem value="generic" label="Create with Strategy">
                  {t.workspaces.create.withStrategy}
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
            className="border-0 text-center !text-4xl font-semibold"
            placeholder={t.workspaces.create.slogan}
            value={prompt}
            onChangeText={setPrompt}
            multiline={true}
            textAlignVertical="top"
            onContentSizeChange={(event) => {
              setHeight(event.nativeEvent.contentSize.height);
            }}
            //fix multiline start to jump if smaller
            style={{
              minHeight: 70,
              height: Math.max(70, height),
            }}
          />

          <View className="pb-16">
            <Button
              size="lg"
              className="flex flex-row items-center justify-center rounded-full"
              onPress={handleCreateWorkspace}
              disabled={pending}
            >
              {pending ? (
                <ActivityIndicator color="#11181C" />
              ) : (
                <>
                  <Text className="mr-2">{t.workspaces.create.button}</Text>
                  <ChevronRight color="#11181C" size={18} />
                </>
              )}
            </Button>
          </View>
        </View>
      </View>
      <FullWindowOverlay>
        <PortalHost name={CUSTOM_PORTAL_HOST_NAME} />
      </FullWindowOverlay>
    </SafeAreaView>
  );
};

export default WorkspaceCreationFlow;
