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
import { StrippedDoc, type Plan, type Step } from "@aleria/db";
import { cloneDeep } from "lodash";
import { Check, ChevronRight, Loader2, Plus, RefreshCcw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { StepCollapsible } from "@/app/(main)/workspaces/[id]/step";
import Link from "next/link";

export function Plan({
  workspace,
  sources,
}: {
  workspace: Workspace;
  sources: StrippedDoc[];
}) {
  const { socket } = useSocket();
  const { push } = useRouter();
  const { agentId } = useParams();

  const [stream, setStream] = useState<string>("");
  const [plan, setPlan] = useState<Plan | null>(workspace.plan);

  useSocketOn("workspace_updated", () => revalidateWorkspace(workspace.id));

  const [status, setStatus] = useState<
    "uninitialized" | "loading" | "finished"
  >("uninitialized");

  useSocketOn("workspace_plan_stream-chunk", (chunk: MessageChunk) => {
    if (workspace.id && chunk.workspaceId === workspace.id) {
      setStream((plan) => plan + chunk.token);
    }
  });

  useSocketOn(
    "workspace_plan_stream-finish",
    async (payload: { workspaceId: string; acc: string }) => {
      if (workspace.id && payload.workspaceId === workspace.id) {
        setStatus("finished");
        setPlan(JSON.parse(payload.acc));
        await revalidateWorkspace(workspace.id);
      }
    },
  );

  const isLoading = status === "loading";

  const currentStep =
    workspace.plan?.steps[
      workspace.plan.steps.findIndex(({ result }) => !result)
    ];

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
            onClick={() =>
              setPlan((plan) => {
                const newPlan = cloneDeep(plan);
                if (newPlan) {
                  newPlan.steps.push({
                    name: "New Step",
                    details: "Enter step details",
                  });
                }
                return newPlan;
              })
            }
            className="hover:bg-secondary flex items-center justify-between rounded-xl p-1.5"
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
            workspace={workspace}
          />
        ))}

        {workspace.plan?.result && (
          <Link
            href={`/workspaces/${workspace.id}`}
            className="hover:bg-secondary flex items-center justify-between rounded-xl p-1.5"
          >
            <span>Result</span>
            <ChevronRight size={18} />
          </Link>
        )}

        {sources?.length > 0 && (
          <Accordion type="single" collapsible>
            <AccordionItem className="border-none pl-2 pr-3" value="item-1">
              <AccordionTrigger>Sources</AccordionTrigger>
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
      <div className="flex w-full items-center justify-center py-2 text-center">
        {workspace.plan && !workspace.plan.result && (
          <Button
            onClick={() => {
              if (currentStep?.agentId !== agentId) {
                push(
                  currentStep
                    ? `/workspaces/${workspace.id}/agents/${currentStep?.agentId}`
                    : `/workspaces/${workspace.id}`,
                );
              }

              socket?.emit("workspace_execute", {
                workspaceId: workspace.id,
              });
            }}
            size="lg"
            className="rounded-full"
          >
            {currentStep?.name || "Get a result"}
            <ChevronRight size={18} />
          </Button>
        )}

        {!workspace.plan && status !== "finished" && (
          <Button
            onClick={() => {
              socket?.emit("workspace_plan", {
                prompt: workspace.prompt,
                workspaceId: workspace.id,
              });
              setStatus("loading");
            }}
            size="lg"
            className="rounded-full"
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
          <div className="flex items-center gap-5 rounded-full px-2 py-1 backdrop-blur-sm">
            <Button
              onClick={() => {
                setStream("");
                setPlan(null);
                socket?.emit("workspace_plan", {
                  prompt: workspace.prompt,
                  workspaceId: workspace.id,
                });
                setStatus("loading");
              }}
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
              onClick={() => {
                socket?.emit("workspace_plan_save", {
                  plan,
                  workspaceId: workspace.id,
                });
              }}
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
    </div>
  );
}
