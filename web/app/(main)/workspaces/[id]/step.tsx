"use client";

import { Dispatch, SetStateAction, useCallback, useRef, useState } from "react";

import { Workspace } from "@/types/common";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { cn } from "@/lib/utils";
import { User, type Plan, type Step } from "@aleria/db";
import { cloneDeep } from "lodash";
import { Check, ChevronDown, ChevronRight, ChevronUp, X } from "lucide-react";
import Link from "next/link";

import { Alert } from "@/components/chat/alert";
import { usePathname } from "next/navigation";
import { useDrag, useDrop } from "react-dnd";

export function StepCollapsible({
  details,
  name,
  agentId,
  index,
  result,
  setPlan,
  workspace,
  user,
}: Step & {
  index: number;
  workspace: Workspace;
  user?: User;
  setPlan?: Dispatch<SetStateAction<Plan | null>>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const ref = useRef<HTMLButtonElement>(null);

  const moveRow = useCallback((dragIndex: number, hoverIndex: number) => {
    setPlan &&
      setPlan((plan) => {
        if (!plan || !plan.steps) return plan;

        const newPlan = cloneDeep(plan);
        const newSteps = newPlan.steps;

        const draggedItem = newSteps.splice(dragIndex, 1)[0];

        newSteps.splice(hoverIndex, 0, draggedItem);

        return {
          ...plan,
          steps: newSteps,
        };
      });
  }, []);

  const [, drop] = useDrop<{ index: number }>({
    accept: "dnd-step",

    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },

    hover(item, monitor) {
      if (!ref.current) {
        return;
      }

      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) {
        return;
      }
      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();

      if (clientOffset) {
        const hoverClientY = clientOffset.y - hoverBoundingRect.top;
        // Dragging downwards
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return;
        }
        // Dragging upwards
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return;
        }
        moveRow && moveRow(dragIndex, hoverIndex);
        item.index = hoverIndex;
      }
    },
  });

  const [collectedDragProps, drag] = useDrag({
    type: "dnd-step",
    item: { index, id: name },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: () => !workspace.plan,
  });

  drag(drop(ref));

  return (
    <Collapsible open={open}>
      <CollapsibleTrigger ref={ref} asChild>
        <div
          className={cn(
            "group flex w-full items-center gap-1 rounded-xl py-1.5 pl-1.5 pr-1.5 text-left text-base",
            agentId && pathname.includes(agentId) && "text-primary",
            collectedDragProps.isDragging && "bg-card",
            agentId && "hover:bg-muted/50",
          )}
        >
          {agentId ? (
            <Link
              href={`${user ? "" : "/s"}/workspaces/${workspace.id}/agents/${agentId}`}
              className="flex w-full items-center justify-between align-middle"
            >
              <span className="flex items-center align-middle">
                {result ? (
                  <Check size={18} className="text-primary mr-1" />
                ) : (
                  <>{index + 1}. </>
                )}{" "}
                {name}
              </span>
              <ChevronRight size={18} />
            </Link>
          ) : (
            <>
              {index + 1}.
              <input
                disabled={!!workspace.plan}
                onChange={(e) =>
                  setPlan &&
                  setPlan((plan) => {
                    const newPlan = cloneDeep(plan);
                    if (newPlan) {
                      newPlan.steps[index].name = e.target.value;
                    }
                    return newPlan;
                  })
                }
                className={
                  "w-full border-none bg-transparent focus:outline-none focus:ring focus-visible:ring-transparent"
                }
                value={name}
              />
              <div className="flex items-center gap-1.5">
                {!workspace.plan && (
                  <Alert
                    btn={
                      <button className="hover:text-destructive-foreground invisible shrink-0 rounded-full p-1.5 text-red-500 hover:bg-red-500 group-hover:visible">
                        <X size={18} />
                      </button>
                    }
                    title={`Delete ${name}?`}
                    onAccept={async () =>
                      setPlan &&
                      setPlan((plan) => {
                        const newPlan = cloneDeep(plan);
                        if (newPlan) {
                          newPlan.steps.splice(index, 1);
                        }
                        return newPlan;
                      })
                    }
                  />
                )}

                {!workspace.plan && (
                  <button
                    className="shrink-0 rounded-xl p-1.5"
                    onClick={() => setOpen(!open)}
                  >
                    {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-2 text-xs">
        <AutoTextarea
          onChange={(e) =>
            setPlan &&
            setPlan((plan) => {
              const newPlan = cloneDeep(plan);
              if (newPlan) {
                newPlan.steps[index].details = e.target.value;
              }
              return newPlan;
            })
          }
          rows={4}
          value={details}
          className="focus-visible:ring-transparent"
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
