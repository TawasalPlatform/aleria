import { Button } from "@/components/ui/button";
import {
  addStep,
  executePlan,
  getWorkflow,
} from "@/components/workflows/actions";
import { Check, Plus, RefreshCcw } from "@/lib/icons";
import { useSocket, useSocketOn } from "@/socket/client";
import { GeneratedStep, MessageChunk, Step, Workflow } from "@aleria/db";
import { parse } from "partial-json";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

import { Text } from "@/components/ui/text";
import { StepCollapsible } from "@/components/workflows/step";
import { useTranslations } from "@/lib/i18n/provider";
import { useColorScheme } from "react-native";

export function Plan({
  workflow: initialWorkflow,
  onExecute,
}: {
  workflow: (Workflow & { steps: Step[] }[]) | any;
  onExecute?: () => Promise<void>;
}) {
  const t = useTranslations();

  const { socket, isConnected } = useSocket();
  // const { model } = useModel();
  const colorScheme = useColorScheme();

  const [stream, setStream] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [workflow, setWorkflow] = useState(initialWorkflow);

  const onStreamChunk = (chunk: MessageChunk) => {
    if (workflow.id && chunk.workflowId === workflow.id) {
      setIsStreaming(true);
      //@ts-ignore fix this shit also web
      setStream(chunk.acc);
    }
  };

  const onStreamFinished = async (payload: {
    workflowId: string;
    acc: string;
  }) => {
    if (workflow.id && payload.workflowId === workflow.id) {
      const updatedWorkflow = await getWorkflow(workflow.id);
      setWorkflow(updatedWorkflow);
      setIsStreaming(false);
    }
  };

  async function execute() {
    if (workflow.id && workflow.steps.length > 0) {
      await executePlan({ workflowId: workflow.id, model: "aleria" });
      onExecute && (await onExecute());
    }
  }

  useSocketOn("workflow_plan_stream-chunk", onStreamChunk);
  useSocketOn("workflow_plan_stream-finish", onStreamFinished);
  useSocketOn("workflow_updated", async () =>
    setWorkflow(await getWorkflow(workflow.id)),
  );

  useEffect(() => {
    if (
      isConnected &&
      !isStreaming &&
      workflow.steps.length < 1 &&
      workflow.status !== "planning"
    ) {
      setIsStreaming(true);
      socket?.emit("workflow_plan", {
        prompt: workflow.prompt,
        workflowId: workflow.id,
        //todo
        model: "aleria",
      });
    }
  }, [isConnected]);

  function reload() {
    setStream("");
    setIsStreaming(true);

    socket?.emit("workflow_plan", {
      prompt: workflow.prompt,
      workflowId: workflow.id,
      //todo
      model: "aleria",
    });
  }

  const onStepDeleted = async () => {
    setWorkflow(await getWorkflow(workflow.id));
  };

  const onStepAdded = async () => {
    await addStep(workflow.id);
    setWorkflow(await getWorkflow(workflow.id));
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
            workflow={workflow}
            onDelete={onStepDeleted}
          />
        ))}

      {workflow?.steps?.length > 1 &&
        !isStreaming &&
        workflow.steps.map((step: any, i: number) => (
          <StepCollapsible
            {...step}
            key={i}
            stepId={step.id}
            index={i}
            isStreaming={isStreaming}
            workflow={workflow}
            onDelete={onStepDeleted}
          />
        ))}

      {workflow.steps.length > 1 &&
        !workflow.result &&
        workflow.status !== "executing" &&
        !isStreaming && (
          <TouchableOpacity
            onPress={async () => await onStepAdded()}
            className="flex-row items-center gap-1 rounded-md p-2"
          >
            <Plus size={16} className="text-foreground" />
            <Text className="text-xl">{t.addStep}</Text>
          </TouchableOpacity>
        )}

      {!isStreaming && workflow.status !== "executing" && !workflow.result && (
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

          {workflow.steps.length > 1 && (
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
