import { executePlan, getWorkspace } from "@/app/workspaces/actions";
import { Button } from "@/components/ui/button";
import { useSocket, useSocketOn } from "@/socket/client";
import { GeneratedStep, MessageChunk } from "@aleria/db";
import { Check, Loader2, RefreshCcw } from "lucide-react-native";
import { parse } from "partial-json";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/text";
import { StepCollapsible } from "@/components/workspaces/step";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "react-native";

export function Plan({ workspace: initialWorkspace, sources }: any) {
  const { socket, isConnected } = useSocket();
  // const { model } = useModel();
  const colorScheme = useColorScheme();

  const [stream, setStream] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [workspace, setWorkspace] = useState(initialWorkspace);

  const onStreamChunk = (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setIsStreaming(true);
      //@ts-ignore fix this shit also web
      setStream(chunk.acc);
    }
  };

  const onStreamFinished = async (payload: {
    workspaceId: string;
    acc: string;
  }) => {
    if (workspace.id && payload.workspaceId === workspace.id) {
      const updatedWorkspace = await getWorkspace(workspace.id);
      setWorkspace(updatedWorkspace);
      setIsStreaming(false);
    }
  };

  async function execute() {
    if (workspace.id && workspace.steps.length > 0) {
      await executePlan({ workspaceId: workspace.id, model: "aleria" });
      // socket?.emit("workspace_execute", {
      //   workspaceId: workspace.id,
      //   //todo
      //   model: "aleria",
      // });
    }
  }

  useSocketOn("workspace_plan_stream-chunk", onStreamChunk);
  useSocketOn("workspace_plan_stream-finish", onStreamFinished);
  // useSocketOn("workspace_updated", () => revalidateWorkspace(workspace.id));

  useEffect(() => {
    if (
      isConnected &&
      !isStreaming &&
      workspace.steps.length < 1 &&
      workspace.status !== "planning"
    ) {
      setIsStreaming(true);
      socket?.emit("workspace_plan", {
        prompt: workspace.prompt,
        workspaceId: workspace.id,
        //todo
        model: "aleria",
      });
    }
  }, [isConnected]);

  function reload() {
    setStream("");
    setIsStreaming(true);

    socket?.emit("workspace_plan", {
      prompt: workspace.prompt,
      workspaceId: workspace.id,
      //todo
      model: "aleria",
    });
  }

  const onStepDeleted = async (stepId: string) => {
    const updatedWorkspace = await getWorkspace(workspace.id);
    setWorkspace(updatedWorkspace);
  };

  return (
    <View className="bg-background flex flex-col">
      <View className="mb-1">
        <Text className="px-3 text-xl font-medium">Plan</Text>
      </View>

      <View>
        {isStreaming &&
          stream &&
          parse(stream).map((step: GeneratedStep, i: number) => (
            <StepCollapsible
              {...step}
              key={i}
              stepId={i.toString()}
              index={i}
              isStreaming={isStreaming}
              workspace={workspace}
              onDelete={onStepDeleted}
            />
          ))}

        {workspace?.steps?.length > 1 &&
          !isStreaming &&
          workspace.steps.map((step: any, i: number) => (
            <StepCollapsible
              {...step}
              key={i}
              stepId={step.id}
              index={i}
              isStreaming={isStreaming}
              workspace={workspace}
              onDelete={onStepDeleted}
            />
          ))}

        {/* {workspace.steps.length > 1 &&
            !workspace.result &&
            workspace.status !== "executing" &&
            !isStreaming && (
              <TouchableOpacity
                onPress={async () => await addStep(workspace.id)}
                className="flex-row items-center gap-1 rounded-md p-2 pr-3"
              >
                <Plus size={16} color={Colors[colorScheme ?? "dark"].text} />
                <Text className="text-sm">add step</Text>
              </TouchableOpacity>
            )} */}

        {/* {sources && sources?.length > 0 && (
            <Accordion type="single" collapsible>
              <View className="border-none">
                <TouchableOpacity className="flex-row items-center pr-3">
                  <Text className="mb-1 text-xl font-medium">Sources</Text>
                </TouchableOpacity>
                <View>
                  {transformToHierarchy(
                    sources.map((doc) => ({
                      ...doc,
                      filePath: doc.filePath.split("/").slice(1).join("/"),
                    })),
                  ).map((node, index) => (
                    <SourceItem
                      key={index}
                      node={node}
                      preview
                      userId={user.id}
                    />
                  ))}
                </View>
              </View>
            </Accordion>
          )} */}
      </View>
      {!isStreaming &&
        workspace.status !== "executing" &&
        !workspace.result && (
          <View className="w-full items-center justify-center py-2">
            <View className="flex-row items-center gap-5 rounded-full px-2 py-1">
              <Button
                onPress={reload}
                variant="ghost"
                className="rounded-full"
                disabled={isStreaming}
              >
                {isStreaming ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <RefreshCcw
                    size={20}
                    color={Colors[colorScheme ?? "dark"].text}
                  />
                )}
              </Button>

              {workspace.steps.length > 1 && (
                <Button
                  onPress={execute}
                  className="rounded-full"
                  disabled={isStreaming}
                >
                  {isStreaming ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Check size={20} color="#11181C" />
                  )}
                </Button>
              )}
            </View>
          </View>
        )}
    </View>
  );
}
