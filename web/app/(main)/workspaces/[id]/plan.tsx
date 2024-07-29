"use client";

import { parse } from "partial-json";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { revalidateWorkspace } from "@/lib/chat/revalidate";
import { MessageChunk } from "@/lib/chat/use-chat";
import { useSocket, useSocketOn } from "@/lib/socket/client";
import { Workspace } from "@/types/common";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { DocumentList } from "@/app/(main)/agents/[id]/dataroom/document-list";
import { transformToHierarchyByParent } from "@/app/(main)/agents/[id]/dataroom/utils";
import { StrippedDoc, User, type Plan, type Step } from "@aleria/db";
import { Check, ChevronRight, Loader2, Plus, RefreshCcw } from "lucide-react";

import { StepCollapsible } from "@/app/(main)/workspaces/[id]/step";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function Plan({
  workspace,
  sources,
  user,
}: {
  workspace: Workspace;
  user?: User;
  sources: StrippedDoc[];
}) {
  const { socket } = useSocket();
  const router = useRouter();

  const [stream, setStream] = useState<string>("");
  const [plan, setPlan] = useState<Plan | null>(workspace.plan);

  const [status, setStatus] = useState<
    "uninitialized" | "loading" | "finished"
  >("uninitialized");

  const onStreamChunk = (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setStream((plan) => plan + chunk.token);
    }
  };

  const onSteamFinished = async (payload: {
    workspaceId: string;
    acc: string;
  }) => {
    if (workspace.id && payload.workspaceId === workspace.id) {
      setStatus("finished");
      setPlan(JSON.parse(payload.acc));
      await revalidateWorkspace(workspace.id);
    }
  };

  const onPlanSaved = async (payload: {
    workspaceId: string;
    agentIds: string[];
  }) => {
    const { workspaceId, agentIds } = payload;

    if (workspaceId && agentIds.length > 0) {
      await revalidateWorkspace(workspace.id);

      router.push(`/workspaces/${workspaceId}/agents/${agentIds[0]}`);
    }
  };

  useSocketOn("workspace_plan_stream-chunk", onStreamChunk);
  useSocketOn("workspace_plan_stream-finish", onSteamFinished);
  useSocketOn("workspace_plan_saved", onPlanSaved);
  useSocketOn("workspace_updated", () => revalidateWorkspace(workspace.id));

  const isLoading = status === "loading";

  const allStepsHaveResults = workspace.plan?.steps.every(
    (step) => !!step.result,
  );

  function addStep() {
    // @ts-expect-error idk idc
    setPlan((plan) => {
      return {
        ...plan,
        steps: [
          ...plan!.steps,
          {
            name: "New Step",
            details: "Enter step details",
            isStarted: false,
          },
        ],
      };
    });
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
    setPlan(null);

    socket?.emit("workspace_plan", {
      prompt: workspace.prompt,
      workspaceId: workspace.id,
    });

    setStatus("loading");
  }

  function save() {
    socket?.emit("workspace_plan_save", {
      plan,
      workspaceId: workspace.id,
    });
  }

  return (
    <div className="flex h-full flex-col pt-3">
      <div className="mb-4 flex flex-col gap-2">
        {!workspace.plan &&
          (plan ? plan : stream && parse(stream)).steps?.map(
            (step: Step, i: number) => (
              <StepCollapsible
                {...step}
                key={i}
                index={i}
                setPlan={setPlan}
                workspace={workspace}
              />
            ),
          )}

        {!workspace.plan && plan && (
          <button
            onClick={addStep}
            className="hover:bg-muted/50 flex items-center justify-between rounded-xl p-1.5 pl-6 pr-3"
          >
            <span>Add step</span>
            <Plus size={18} />
          </button>
        )}

        {workspace.plan?.steps.map((step, i: number) => (
          <StepCollapsible
            {...step}
            key={i}
            index={i}
            setPlan={setPlan}
            user={user}
            workspace={workspace}
          />
        ))}

        {workspace.plan?.result && (
          <Link
            href={`${user ? "" : "/s"}/workspaces/${workspace.id}`}
            className="flex items-center justify-between rounded-xl p-1.5"
          >
            <span>Final Result</span>
            <ChevronRight size={18} />
          </Link>
        )}

        <div className="flex w-full items-center justify-center py-2 text-center">
          {workspace.plan && allStepsHaveResults && !workspace.plan?.result && (
            <Button onClick={() => {}} size="lg" className="rounded-full">
              get a result
              <ChevronRight size={18} />
            </Button>
          )}

          {!workspace.plan && status !== "finished" && (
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

          {!workspace.plan && status === "finished" && (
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

        {sources?.length > 0 && (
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
                {transformToHierarchyByParent(sources).map((node, index) => (
                  <DocumentList
                    active
                    key={index}
                    node={node}
                    workspaceId={workspace.id}
                  />
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </div>
    </div>
  );
}
