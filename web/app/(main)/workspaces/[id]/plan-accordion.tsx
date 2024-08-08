"use client";

import { DocumentList } from "@/app/(main)/chats/[id]/dataroom/document-list";
import { transformToHierarchyByParent } from "@/app/(main)/chats/[id]/dataroom/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { revalidateWorkspace } from "@/lib/chat/revalidate";
import { MessageChunk } from "@/lib/chat/use-chat";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Workspace } from "@/types/common";
import { parse } from "partial-json";
import { useState } from "react";

import {
  DbOrGeneratedStep,
  Step,
  StrippedDoc,
  type GeneratedStep,
} from "@aleria/db";
import { Check, ChevronRight, Loader2, Plus, RefreshCcw } from "lucide-react";

import { StepCollapsible } from "@/app/(main)/workspaces/[id]/step";

export function PlanAccordion({
  workspace,
  sources,
  className,
}: {
  workspace: Workspace & { steps: Step[] };
  sources?: StrippedDoc[];
  className?: string;
}) {
  const { socket } = useSocket();

  const [stream, setStream] = useState<string>("");
  const [steps, setSteps] = useState<DbOrGeneratedStep[]>(workspace.steps);

  const [status, setStatus] = useState<
    "uninitialized" | "loading" | "finished"
  >("uninitialized");

  const onStreamChunk = (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setStream((plan) => plan + chunk.token);
    }
  };

  const onStreamFinished = async (payload: {
    workspaceId: string;
    acc: string;
  }) => {
    if (workspace.id && payload.workspaceId === workspace.id) {
      setStatus("finished");
      setSteps(JSON.parse(payload.acc));
      await revalidateWorkspace(workspace.id);
    }
  };

  const onPlanSaved = async (payload: {
    workspaceId: string;
    chatIds: string[];
  }) => {
    const { workspaceId, chatIds } = payload;

    if (workspaceId && chatIds.length > 0) {
      await revalidateWorkspace(workspace.id);

      socket?.emit("workspace_execute_step", {
        workspaceId: workspace.id,
      });
    }
  };

  useSocketOn("workspace_plan_stream-chunk", onStreamChunk);
  useSocketOn("workspace_plan_stream-finish", onStreamFinished);
  useSocketOn("workspace_plan_saved", onPlanSaved);
  useSocketOn("workspace_updated", () => revalidateWorkspace(workspace.id));

  const isLoading = status === "loading";

  function addStep() {
    setSteps((oldPlan) => [
      ...oldPlan,
      {
        name: "New Step",
        details: "Enter step details",
        completed: false,
      },
    ]);
  }

  function create() {
    socket?.emit("workspace_plan", {
      prompt: workspace.prompt,
      workspaceId: workspace.id,
    });

    setStatus("loading");
  }

  function reload() {
    setStream("");
    setSteps([]);

    socket?.emit("workspace_plan", {
      prompt: workspace.prompt,
      workspaceId: workspace.id,
    });

    setStatus("loading");
  }

  function save() {
    socket?.emit("workspace_plan_save", {
      workspaceId: workspace.id,
      steps,
    });
  }

  return (
    <Accordion
      type="single"
      className="bg-background sticky top-0 z-10 md:hidden"
      collapsible={status !== "loading"}
    >
      <AccordionItem value="item-1">
        <AccordionTrigger>Plan</AccordionTrigger>
        <AccordionContent>
          <div className={cn("flex flex-col", className)}>
            <div className="mb-4 flex flex-col">
              {workspace.steps.length < 1 && (
                <>
                  {(steps.length > 0 ? steps : parse(stream || "[]"))?.map(
                    (step: GeneratedStep, i: number) => (
                      <StepCollapsible
                        {...step}
                        key={i}
                        index={i}
                        setSteps={setSteps}
                        workspace={workspace}
                      />
                    ),
                  )}
                </>
              )}

              {workspace.steps.length < 1 && steps.length > 0 && (
                <button
                  onClick={addStep}
                  className="hover:bg-muted/50 flex items-center justify-between rounded-xl p-1.5 pl-6 pr-1.5"
                >
                  <span>Add step</span>
                  <Plus size={18} />
                </button>
              )}

              {workspace.steps.map((step, i: number) => (
                <StepCollapsible
                  {...step}
                  key={i}
                  stepId={step.id}
                  index={i}
                  setSteps={setSteps}
                  workspace={workspace}
                />
              ))}

              <div className="flex w-full items-center justify-center py-2 text-center">
                {workspace.steps.length < 1 && status !== "finished" && (
                  <Button
                    onClick={create}
                    size="lg"
                    className="w-full rounded-full"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        create the plan <ChevronRight size={18} />
                      </>
                    )}
                  </Button>
                )}

                {workspace.steps.length < 1 && status === "finished" && (
                  <div className="fixed bottom-4 z-[9999] flex items-center gap-5 rounded-full px-2 py-1 backdrop-blur-sm">
                    <Button
                      onClick={reload}
                      size="icon"
                      variant="secondary"
                      className="rounded-full"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : (
                        <RefreshCcw size={20} />
                      )}
                    </Button>

                    <Button
                      onClick={save}
                      size="icon"
                      className="rounded-full"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : (
                        <Check size={20} />
                      )}
                    </Button>
                  </div>
                )}
              </div>

              {sources && sources?.length > 0 && (
                <Accordion type="single" collapsible>
                  <AccordionItem className="border-none" value="item-1">
                    <AccordionTrigger className="flex items-center pr-3 text-left align-middle hover:no-underline">
                      <header>
                        <h2 className="mb-1 text-xl font-medium">Sources</h2>
                        <p className="text-muted-foreground/50 text-sm">
                          Only these sources will be used in workspace
                        </p>
                      </header>
                    </AccordionTrigger>
                    <AccordionContent>
                      {transformToHierarchyByParent(sources).map(
                        (node, index) => (
                          <DocumentList active key={index} node={node} />
                        ),
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
