import { addStep, executePlan, getWorkspace } from "@/app/workspaces/actions";
import { Button } from "@/components/ui/button";
import { Check, Plus, RefreshCcw } from "@/lib/icons";
import { useSocket, useSocketOn } from "@/socket/client";
import { GeneratedStep, MessageChunk, Step, Workspace } from "@aleria/db";
import { parse } from "partial-json";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import { Text } from "@/components/ui/text";
import { StepCollapsible } from "@/components/workspaces/step";
import { useTranslations } from "@/lib/i18n/provider";
import { useColorScheme } from "react-native";

export function Plan({
  workspace: initialWorkspace,
  onExecute,
}: {
  workspace: (Workspace & { steps: Step[] }[]) | any;
  onExecute?: () => Promise<void>;
}) {
  const t = useTranslations();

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
      onExecute && (await onExecute());
    }
  }

  useSocketOn("workspace_plan_stream-chunk", onStreamChunk);
  useSocketOn("workspace_plan_stream-finish", onStreamFinished);
  useSocketOn("workspace_updated", async () =>
    setWorkspace(await getWorkspace(workspace.id)),
  );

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

  const onStepDeleted = async () => {
    setWorkspace(await getWorkspace(workspace.id));
  };

  const onStepAdded = async () => {
    await addStep(workspace.id);
    setWorkspace(await getWorkspace(workspace.id));
  };

  return (
    <View className="">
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

      {workspace.steps.length > 1 &&
        !workspace.result &&
        workspace.status !== "executing" &&
        !isStreaming && (
          <TouchableOpacity
            onPress={async () => await onStepAdded()}
            className="flex-row items-center gap-1 rounded-md p-2"
          >
            <Plus size={16} className="text-foreground" />
            <Text className="text-lg">{t.workspaces.plan.addStep}</Text>
          </TouchableOpacity>
        )}

      {!isStreaming &&
        workspace.status !== "executing" &&
        !workspace.result && (
          <View className="mt-6 w-full flex-1 flex-row items-center justify-center gap-4">
            <Button
              onPress={reload}
              variant="ghost"
              size="icon"
              className="rounded-full"
              disabled={isStreaming}
            >
              {isStreaming ? (
                <ActivityIndicator size={20} />
              ) : (
                <RefreshCcw size={20} className="text-foreground" />
              )}
            </Button>

            {workspace.steps.length > 1 && (
              <Button
                onPress={execute}
                size="icon"
                className="rounded-full"
                disabled={isStreaming}
              >
                {isStreaming ? (
                  <ActivityIndicator className="text-slate-900" size={20} />
                ) : (
                  <Check size={20} className="text-slate-900" />
                )}
              </Button>
            )}
          </View>
        )}
    </View>
  );
}
