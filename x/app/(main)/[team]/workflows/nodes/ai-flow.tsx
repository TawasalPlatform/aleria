"use client";

import {
  generateFlow,
  run,
  toggleWorkflow,
} from "@/app/(main)/[team]/workflows/actions";
import { TriggerMenu } from "@/app/(main)/[team]/workflows/nodes/base-node";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSocketOn } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Edge, Node, useReactFlow, useStore } from "@xyflow/react";
import { isEqual } from "lodash";
import {
  ChartNoAxesGantt,
  CheckIcon,
  Grip,
  PlayIcon,
  SparklesIcon,
  ZapIcon,
} from "lucide-react";
import { nanoid } from "nanoid";
import { memo, useCallback, useState } from "react";

export const ai_flow = memo(function Node({
  data,
  id,
  selected,
}: Node<{ name: string; prompt: string }>) {
  const {
    getNodesBounds,
    updateNodeData,
    setCenter,
    getNode,
    addNodes,
    addEdges,
  } = useReactFlow();

  const [isLoading, setIsLoading] = useState(false);
  const [stream, setStream] = useState("");

  const { x, y, minWidth, minHeight, hasChildNodes } = useStore((store) => {
    const childNodes = Array.from(store.nodes.values()).filter(
      (n) => n.parentId === id,
    );

    const { height, width, x, y } = getNodesBounds(childNodes);

    return {
      minWidth: width + 20 * 2,
      minHeight: height + 20 * 2,
      x,
      y,
      hasChildNodes: childNodes.length > 0,
    };
  }, isEqual);

  const addTrigger = useCallback(
    (type: string) => {
      const nodeId = nanoid(10);

      const newNode: Node = {
        id: nodeId,
        type,
        position: { x, y },
        parentId: id,
        expandParent: false,
        data: {},
      };

      addNodes(newNode);
    },
    [addNodes, id, x, y],
  );

  useSocketOn("flow-stream-chunk", (payload) => {
    if (payload.parentId === id) {
      setStream(payload.acc);
      setIsLoading(true);
    }
  });

  useSocketOn("flow-stream-finish", (payload) => {
    setIsLoading(false);
    if (payload.parentId === id) {
      try {
        const cleanedCompletion = (
          payload.acc.split("</think>")[1] || payload.acc
        ).trim();

        console.log(cleanedCompletion);
        const data = JSON.parse(cleanedCompletion) as {
          nodes: Node[];
          edges: Edge[];
        };

        const node = getNode(id);

        if (node) {
          const { position } = node;
          setCenter(position.x + 1000, position.y + 100, {
            duration: 500,
            zoom: 0.5,
          });
        }

        addNodes(
          data.nodes.map((node) => ({
            ...node,
            id: `${id}-${node.id}`,
            parentId: id,
          })),
        );

        addEdges(
          data.edges.map((edge) => ({
            ...edge,
            id: nanoid(),
            source: `${id}-${edge.source}`,
            target: `${id}-${edge.target}`,
          })),
        );
      } catch (error) {
        console.error("Error parsing JSON chunk:", error);
      }
    }
  });

  return (
    <div
      className={cn(
        "bg-muted/60 ring-muted/50 relative flex h-full min-h-10 w-full min-w-96 flex-col justify-between rounded-xl p-2 ring ring-inset",
        !hasChildNodes && "h-52 w-96",
      )}
    >
      {hasChildNodes && (
        <div className="absolute -top-12 flex min-h-11 min-w-[700px] items-center gap-2 text-lg font-semibold">
          <Grip className="drag-custom shrink-0" size={20} />
          {/* <input
          onChange={(e) => updateNodeData(id, { name: e.target.value })}
          className="w-auto font-semibold ring-0 focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-transparent focus-visible:ring-offset-0"
          value={data?.name}
        /> */}
          {data?.name}

          {selected && (
            <>
              <form action={toggleWorkflow.bind(null, id, true)}>
                <SubmitButton size="sm" variant="ghost">
                  <CheckIcon size={14} className="mr-1" /> activate
                </SubmitButton>
              </form>

              <form action={run.bind(null, id)}>
                <SubmitButton size="sm" variant="ghost">
                  <PlayIcon size={14} className="mr-1" />
                  manual run
                </SubmitButton>
              </form>
            </>
          )}
        </div>
      )}

      {!hasChildNodes && (
        <>
          {isLoading ? (
            <section className={cn("overflow-hidden rounded-3xl px-3")}>
              <h2
                className={cn(
                  "text-muted-foreground flex animate-pulse items-center gap-1 text-xl font-semibold",
                )}
              >
                <ChartNoAxesGantt size={18} /> generating workflow
              </h2>

              <p
                className={cn(
                  "prose prose-slate dark:prose-invert text-muted-foreground h-full pb-2",
                )}
              >
                {stream.substring(stream.length - 400)}
              </p>
            </section>
          ) : (
            <form
              className="flex w-full grow flex-col justify-between"
              action={async (formData: FormData) => {
                const { name } = await generateFlow(formData);
                setIsLoading(true);

                if (name) {
                  updateNodeData(id, { name });
                }
              }}
            >
              <AutoTextarea
                required
                name="prompt"
                className="text-primary drag-custom w-full grow rounded-2xl border-none bg-transparent text-base font-semibold"
                autoFocus
                rows={4}
                rowLimit={6}
                placeholder="what will we build today?"
              />
              <input hidden defaultValue={id} name="parentId" />
              <div className="flex items-center gap-2 self-end text-xs">
                <TriggerMenu addTrigger={addTrigger}>
                  <Button size="sm" variant="ghost">
                    <ZapIcon size={14} className="mr-1" />
                    start with trigger
                  </Button>
                </TriggerMenu>

                <Switch name="thinking" id="thinking" />
                <Label htmlFor="thinking">thinking</Label>
                <SubmitButton size="sm" variant="ghost-primary">
                  <SparklesIcon size={14} className="mr-1" />
                  let's build
                </SubmitButton>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
});
