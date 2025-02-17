"use client";

import { transformToHierarchy } from "@/app/(main)/dataroom/utils";
import { StepCollapsible } from "@/app/(main)/workspaces/[id]/step";
import { addStep } from "@/app/(main)/workspaces/actions";
import { useLocalStorage } from "@/components/connecting";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { revalidateWorkspace } from "@/lib/chat/revalidate";
import { MessageChunk } from "@/lib/chat/use-chat";
import { useModel } from "@/lib/model-context";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Workspace } from "@/types/common";
import { Step, StrippedDoc, User, type GeneratedStep } from "@aleria/db";
import { TriggerProvider } from "@trigger.dev/react";
import { Check, Loader2, Plus, RefreshCcw } from "lucide-react";
import { parse } from "partial-json";
import { useEffect, useState } from "react";
import { SourcePreview } from "../../dataroom/sources-preview";

export function Plan({
  workspace,
  sources,
  className,
  user,
}: {
  workspace: Workspace & { steps: Step[] };
  user: User;
  sources?: StrippedDoc[];
  className?: string;
}) {
  const t = useTranslations();
  const { socket, isConnected } = useSocket();
  const { model } = useModel();

  const [stream, setStream] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [displayedSteps, setDisplayedSteps] = useState(workspace.steps);

  const onStreamChunk = (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setIsStreaming(true);
      setStream(chunk.acc);
    }
  };

  const onStreamFinished = async (payload: {
    workspaceId: string;
    acc: string;
  }) => {
    if (workspace.id && payload.workspaceId === workspace.id) {
      revalidateWorkspace(workspace.id);
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    setDisplayedSteps(workspace.steps);
  }, [workspace.steps]);

  function execute() {
    if (workspace.id && workspace.steps.length > 0) {
      socket?.emit("workspace_execute", {
        workspaceId: workspace.id,
        model,
      });
    }
  }

  useSocketOn("workspace_plan_stream-chunk", onStreamChunk);
  useSocketOn("workspace_plan_stream-finish", onStreamFinished);
  useSocketOn("workspace_updated", () => revalidateWorkspace(workspace.id));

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
        model,
      });
    }
  }, [isConnected]);

  function reload() {
    setStream("");
    setIsStreaming(true);

    socket?.emit("workspace_plan", {
      prompt: workspace.prompt,
      workspaceId: workspace.id,
      model,
    });
  }

  const localStorage = useLocalStorage();
  const baseIp = localStorage?.getItem("baseIp");
  const triggerUrl = baseIp
    ? `http://${baseIp}:3030`
    : process.env.NEXT_PUBLIC_TRIGGER_API_URL!;

  return (
    <TriggerProvider
      apiUrl={triggerUrl}
      publicApiKey={process.env.NEXT_PUBLIC_TRIGGER_PUBLIC_API_KEY!}
    >
      <div className={cn("bg-background z-0 flex flex-col", className)}>
        <header className="bg-background mb-1">
          <h2 className="text-xl font-medium">plan</h2>
        </header>

        <div className="flex flex-col gap-px">
          {isStreaming && stream
            ? parse(stream).map((step: GeneratedStep, i: number) => (
                <StepCollapsible
                  {...step}
                  key={i}
                  stepId={i.toString()}
                  index={i}
                  isStreaming={isStreaming}
                  workspace={workspace}
                />
              ))
            : displayedSteps.length > 1 &&
              displayedSteps.map((step, i: number) => (
                <StepCollapsible
                  {...step}
                  key={i}
                  stepId={step.id}
                  index={i}
                  isStreaming={false}
                  workspace={workspace}
                />
              ))}

          {displayedSteps.length > 1 &&
            !workspace.result &&
            workspace.status !== "executing" &&
            !isStreaming && (
              <button
                onClick={async () => await addStep(workspace.id)}
                className="hover:bg-muted/50 group -ml-2 flex items-center gap-1 rounded-md p-2 pr-3 align-middle text-sm"
              >
                <Plus size={16} /> {t.addStep}
              </button>
            )}
          {!isStreaming &&
            workspace.status !== "executing" &&
            !workspace.result && (
              <div className="flex w-full items-center justify-center py-2 text-center">
                <div className="flex items-center gap-5 rounded-full px-2 py-1 backdrop-blur-sm">
                  <Button
                    onClick={reload}
                    size="icon"
                    variant="ghost"
                    className="hover:text-primary rounded-full hover:bg-transparent"
                    disabled={isStreaming}
                  >
                    {isStreaming ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : (
                      <RefreshCcw size={20} />
                    )}
                  </Button>

                  {displayedSteps.length > 1 && (
                    <Button
                      onClick={execute}
                      size="icon"
                      className="rounded-full"
                      disabled={isStreaming}
                    >
                      {isStreaming ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : (
                        <Check size={20} />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}

          {sources && sources?.length > 0 && (
            <Accordion type="single" collapsible>
              <AccordionItem className="border-none" value="item-1">
                <AccordionTrigger className="flex items-center pr-3 text-left align-middle hover:no-underline">
                  <h2 className="mb-1 text-xl font-medium">sources</h2>
                </AccordionTrigger>
                <AccordionContent>
                  {transformToHierarchy(
                    sources.map((doc) => ({
                      ...doc,
                      filePath: doc.filePath.split("/").slice(1).join("/"),
                    })),
                  ).map((node, index) => (
                    <SourcePreview key={index} node={node} userId={user.id} />
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </div>
      </div>
    </TriggerProvider>
  );
}
