"use client";

import { Dispatch, SetStateAction, useCallback, useRef, useState } from "react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import { cn } from "@/lib/utils";
import {
  DbOrGeneratedStep,
  WorkspaceWithSteps,
  type GeneratedStep,
} from "@aleria/db";
import { Check, ChevronDown, ChevronUp, CornerUpLeft, X } from "lucide-react";

import { toggleStep } from "@/app/(main)/workspaces/actions";
import { Alert } from "@/components/chat/alert";
import { useDrag, useDrop } from "react-dnd";

export function StepCollapsible({
  details,
  name,
  index,
  setSteps,
  workspace,
  completed,
  stepId,
}: GeneratedStep & {
  completed?: boolean;
  stepId?: string;
  index: number;
  workspace: WorkspaceWithSteps;
  setSteps: Dispatch<SetStateAction<DbOrGeneratedStep[]>>;
}) {
  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLButtonElement>(null);

  const moveRow = useCallback(
    (dragIndex: number, hoverIndex: number) => {
      setSteps((oldSteps) => {
        if (!oldSteps) return oldSteps;

        const newSteps = [...oldSteps];

        const draggedItem = newSteps.splice(dragIndex, 1)[0];

        newSteps.splice(hoverIndex, 0, draggedItem);
        return newSteps;
      });
    },
    [setSteps],
  );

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
    canDrag: () => workspace.steps.length < 1 || !!workspace?.strategyId,
  });

  drag(drop(ref));

  return (
    <Collapsible open={open}>
      <CollapsibleTrigger ref={ref} asChild>
        <div
          className={cn(
            "group w-full rounded-xl text-left text-base",
            collectedDragProps.isDragging && "bg-card",
          )}
        >
          <div className="flex items-center gap-1">
            {completed ? (
              <Check className="text-primary mr-0.5" size={20} />
            ) : (
              index + 1 + "."
            )}
            <input
              disabled={workspace.steps.length > 0 && !workspace?.strategyId}
              onChange={(e) => {
                setSteps &&
                  setSteps((oldSteps) => {
                    const newPlan = oldSteps.map((step, i) =>
                      i === index ? { ...step, name: e.target.value } : step,
                    );
                    return newPlan;
                  });
              }}
              className={
                "w-full border-none bg-transparent py-1.5 focus:outline-none focus:ring focus-visible:ring-transparent"
              }
              value={name}
            />
            <div className="flex items-center gap-1.5">
              {(workspace.steps.length < 1 || workspace?.strategyId) && (
                <Alert
                  btn={
                    <button className="hover:text-destructive-foreground invisible shrink-0 rounded-full p-1.5 text-red-500 hover:bg-red-500 group-hover:visible">
                      <X size={18} />
                    </button>
                  }
                  title={`Delete ${name}?`}
                  onAccept={async () =>
                    setSteps &&
                    setSteps((oldSteps) => {
                      const newSteps = [...oldSteps];
                      newSteps.splice(index, 1);
                      return newSteps;
                    })
                  }
                />
              )}
              {(workspace.steps.length < 1 || workspace?.strategyId) && (
                <button
                  className="hover:bg-muted shrink-0 rounded-full p-1.5"
                  onClick={() => setOpen(!open)}
                >
                  {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              )}
              {workspace.steps.length > 0 &&
                stepId &&
                !workspace.result &&
                !workspace?.strategyId && (
                  <button
                    className="hover:bg-muted invisible shrink-0 rounded-full p-1.5 group-hover:visible"
                    onClick={async () => await toggleStep(stepId)}
                  >
                    {completed ? (
                      <CornerUpLeft size={16} />
                    ) : (
                      <Check size={16} />
                    )}
                  </button>
                )}
            </div>
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-2 text-xs">
        <AutoTextarea
          onChange={(e) =>
            setSteps &&
            setSteps((oldSteps) => {
              const newPlan = oldSteps.map((step, i) =>
                i === index ? { ...step, details: e.target.value } : step,
              );
              return newPlan;
            })
          }
          rows={4}
          disabled={workspace.steps.length > 0 && !workspace?.strategyId}
          rowLimit={20}
          value={details}
          className="focus-visible:ring-transparent"
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
