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
import { Check, ChevronDown, ChevronUp, Pen, X } from "lucide-react";

import { deleteStep, editStep } from "@/app/(main)/workspaces/actions";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { useDrag, useDrop } from "react-dnd";

export function StepCollapsible({
  details,
  name,
  index,
  setSteps,
  workspace,
  isStreaming,
  stepId,
}: GeneratedStep & {
  completed?: boolean;
  stepId: string;
  index: number;
  workspace: WorkspaceWithSteps;
  isStreaming: boolean;
  setSteps?: Dispatch<SetStateAction<DbOrGeneratedStep[]>>;
}) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const ref = useRef<HTMLButtonElement>(null);

  const moveRow = useCallback(
    (dragIndex: number, hoverIndex: number) => {
      setSteps &&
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
  });

  drag(drop(ref));

  function updateStep(formData: FormData) {
    editStep(stepId, formData);
    setIsEditing(false);
  }

  return (
    <Collapsible open={open} asChild>
      <form action={updateStep}>
        <CollapsibleTrigger ref={ref} asChild>
          <div
            className={cn(
              "hover:bg-muted/50 group -mx-2 flex h-9 justify-between rounded-md px-2 text-sm",
              isEditing && "bg-muted/50",
            )}
          >
            <div className="flex w-full items-center justify-between gap-1">
              {index + 1 + "."}
              {isEditing ? (
                <input
                  name="name"
                  autoFocus
                  className={
                    "w-full border-none py-2 focus:outline-none focus:ring focus-visible:ring-transparent"
                  }
                  defaultValue={name}
                />
              ) : (
                <p
                  className={
                    "flex items-center truncate border-none py-2 focus:outline-none focus:ring focus-visible:ring-transparent"
                  }
                  title={name}
                >
                  {name}
                </p>
              )}
              <div className="text-muted-foreground/50 ml-auto flex items-center align-middle group-hover:visible md:invisible">
                {isEditing ? (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                    onClick={() => {
                      setIsEditing(true);
                      setOpen(true);
                    }}
                  >
                    <Check size={14} />
                  </Button>
                ) : (
                  <>
                    {stepId &&
                      !isStreaming &&
                      !workspace.result &&
                      workspace.status !== "executing" && (
                        <>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                            onClick={() => {
                              setIsEditing(true);
                              setOpen(true);
                            }}
                          >
                            <Pen size={14} />
                          </Button>
                          <Alert
                            btn={
                              <button className="flex h-6 w-7 items-center justify-center rounded-full hover:bg-transparent hover:text-red-500">
                                <X size={18} />
                              </button>
                            }
                            title={`Delete ${name}?`}
                            onAccept={async () =>
                              deleteStep(stepId, workspace.id)
                            }
                          />
                        </>
                      )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-7 rounded-full hover:bg-transparent"
                      onClick={() => setOpen(!open)}
                    >
                      {open ? (
                        <ChevronUp size={20} />
                      ) : (
                        <ChevronDown size={20} />
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-2 text-xs">
          <AutoTextarea
            name="details"
            disabled={!isEditing}
            rows={4}
            rowLimit={20}
            defaultValue={details}
            className="focus-visible:ring-transparent"
          />
        </CollapsibleContent>
      </form>
    </Collapsible>
  );
}
