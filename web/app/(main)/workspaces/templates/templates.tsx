"use client";

import { Alert } from "@/components/chat/alert";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { getLinks } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useTranslations } from "@/i18n/provider";
import { cn, copyToClipboard } from "@/lib/utils";
import {
  GeneratedStep,
  Message,
  Step,
  Workspace,
  WorkspaceStrategy,
} from "@aleria/db";
import { groupBy } from "lodash";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon,
  Pen,
  Plus,
  Star,
  StarOff,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useRef, useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import { toast } from "sonner";
import { deleteStrategy, editStep, pinStrategy } from "../actions";
import { PinnedWorkspaces } from "../pinned-workspaces";

export function Templates({
  templates,
  workspaces,
}: {
  templates: WorkspaceStrategy[];
  workspaces: (Workspace &
    Partial<Message> & { steps: Step[]; isPinned: boolean | null })[];
}) {
  const router = useRouter();
  const t = useTranslations();

  const groupedTemplates = groupBy(
    templates.filter(({ isPinned }) => !isPinned),
    (template) => t.formatDate(template.createdAt ?? "", "EEEE, MMMM d"),
  );

  const pinnedWorkspaces = workspaces.filter(({ isPinned }) => !!isPinned);
  const pinnedTemplates = templates.filter(({ isPinned }) => !!isPinned);

  const handleCreateWorkspace = () => {
    router.push("/workspaces/create");
  };

  return (
    <main className="flex h-[calc(100vh-40px)] flex-col overflow-hidden px-4 md:container md:flex-row md:gap-2 md:px-4">
      <div className="flex h-full flex-col md:w-2/3">
        <header className="bg-background sticky top-0 z-10 mb-2 flex flex-row items-center justify-between">
          <HeaderTitle
            paths={[
              {
                title: t.workspaces,
                href: "/workspaces",
                className: "text-foreground inline-block mr-2 md:mr-0",
              },
              {
                title: t.templates,
                href: "/workspaces/templates",
                className: "inline-block",
              },
            ]}
          />
          <Button
            variant="ghost"
            onClick={handleCreateWorkspace}
            className="gap-1"
          >
            <Plus size={20} />
            {t.addNewWorkspace}
          </Button>
        </header>

        <div className="scrollbar-hide overflow-y-auto pb-10 md:w-4/5">
          {pinnedTemplates.length > 0 && (
            <>
              <p className="text-muted-foreground mb-1 flex items-center gap-1 align-middle font-semibold text-yellow-500 md:flex md:px-0">
                <Star size={18} /> {t.pinned}
              </p>
              <div className="mb-6 flex-col gap-px px-4 md:flex md:px-2">
                {pinnedTemplates.map((template) => (
                  <TemplateItem key={template.id} template={template} />
                ))}
              </div>
            </>
          )}

          {Object.entries(groupedTemplates).map(([date, templates]) => (
            <Fragment key={date}>
              <p className="text-muted-foreground mb-1 px-4 font-semibold md:flex md:px-0">
                {date}
              </p>
              <div className="mb-6 flex-col gap-px px-4 md:flex md:px-2">
                {templates.map((template) => (
                  <TemplateItem key={template.id} template={template} />
                ))}
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      <div className="bg-muted/50 h-auto w-px" />

      <PinnedWorkspaces workspaces={pinnedWorkspaces} />
    </main>
  );
}

function TemplateItem({ template }: { template: WorkspaceStrategy }) {
  const router = useRouter();
  const t = useTranslations();

  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="flex flex-col">
      <div
        className={cn(
          "hover:bg-muted/50 group -mx-2 flex flex-row items-center justify-between rounded-md md:px-2",
          isEditing && "text-primary",
        )}
      >
        <Link
          href={`/workspaces/create?templateId=${template.id}`}
          className="flex-1"
        >
          <div className="block grow py-1.5">
            <span className="text-sm">{template.name}</span>
          </div>
        </Link>

        <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
          <Button
            variant="ghost"
            size="sm"
            className="opacity-0 hover:bg-transparent group-hover:opacity-100"
            onClick={() =>
              router.push(`/workspaces/create?templateId=${template.id}`)
            }
          >
            <Plus size={16} className="mr-2" />
            {t.useTemplate}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-7 opacity-0 hover:bg-transparent group-hover:opacity-100"
            onClick={() => setIsEditing(!isEditing)}
          >
            <Pen size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
            onClick={async () => {
              if (template.id) {
                const { joinLink } = getLinks(template.id);
                copyToClipboard(joinLink);
                toast.success(t.linkCopied);
              }
            }}
          >
            <LinkIcon size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-7 rounded-full hover:bg-transparent hover:text-yellow-500"
            onClick={async () =>
              await pinStrategy(template.id, !template.isPinned)
            }
          >
            {template.isPinned ? <StarOff size={14} /> : <Star size={14} />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
            onClick={async () => await deleteStrategy(template.id)}
          >
            <X size={14} />
          </Button>
        </div>
      </div>

      {isEditing && (
        <div className="flex flex-col gap-px">
          {template.steps?.map((step, i: number) => (
            <StepCollapsible {...step} key={i} index={i} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}

export function StepCollapsible({
  details,
  name,
  index,
  template,
}: GeneratedStep & {
  completed?: boolean;
  index: number;
  template: any;
}) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const ref = useRef<HTMLButtonElement>(null);

  const moveRow = useCallback(
    async (dragIndex: number, hoverIndex: number) => {
      const oldSteps = template.steps;
      if (!oldSteps) return oldSteps;

      const newSteps = [...oldSteps];

      const draggedItem = newSteps.splice(dragIndex, 1)[0];

      newSteps.splice(hoverIndex, 0, draggedItem);
      const newOrder = newSteps.map((step, i) => ({ ...step, order: i + 1 }));

      // await setSteps(template.id, newOrder);
    },
    [template.id, template.steps],
  );

  const [, drop] = useDrop<{ index: number }>({
    accept: "dnd-step",

    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },

    drop(item, monitor) {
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
    editStep(String(index), formData);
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
                    {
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
                          onAccept={
                            async () => {}
                            // deleteStep(stepId, template.id)
                          }
                        />
                      </>
                    }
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
