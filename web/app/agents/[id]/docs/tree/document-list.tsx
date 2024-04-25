"use client";

import { DocNode } from "@/app/agents/[id]/docs/tree/page";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useState } from "react";

import { useRunDetails } from "@trigger.dev/react";

import {
  Ban,
  Check,
  File,
  Folder,
  FolderOpen,
  MessageSquarePlus,
  Trash,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { deleteDoc, setDocActive } from "@/app/agents/[id]/dataroom/actions";
import { ItemTypes } from "@/components/chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { sortBy } from "lodash";
import { useDrag } from "react-dnd";

interface DropResult {
  name: string;
}

export default function DocumentList({
  node,
  agentId,
}: {
  node: DocNode;
  agentId: string;
}) {
  const [{}, drag] = useDrag(() => ({
    type: ItemTypes.doc,
    item: node,
    end: async (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();
      if (item && dropResult) {
        await setDocActive({ agentId, docId: node.doc.id }, !node.doc.isActive);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
  }));

  const params = useSearchParams();
  const pathParam = params.get("path");

  const path = decodeURI(pathParam || "").split("/");

  const inPath = path.includes(node.doc.id);
  const [open, setOpen] = useState(inPath);

  const {
    data: runData,
    isLoading: runIsLoading,
    isError: runIsError,
  } = useRunDetails(node.doc.runId!);

  const isSuccess = !!node.doc.summary;

  const isLoading =
    runIsLoading ||
    runData?.status === "PENDING" ||
    runData?.status === "QUEUED" ||
    runData?.status === "STARTED" ||
    runData?.status === "WAITING_TO_CONTINUE" ||
    runData?.status === "WAITING_TO_EXECUTE" ||
    runData?.status === "EXECUTING" ||
    !node.doc.summary;

  const isError =
    runIsError ||
    runData?.status === "FAILURE" ||
    runData?.status === "CANCELED" ||
    runData?.status === "TIMED_OUT";

  const className = cn(
    isError && "text-red-500",
    isLoading && "text-orange-500 animate-pulse",
    isSuccess && "text-green-500",
  );

  function getIcon() {
    if (
      node.children &&
      node.children.length > 0 &&
      node.doc.kind === "folder"
    ) {
      if (open) return <FolderOpen size={18} />;

      return (
        <div className="relative">
          <Badge
            variant="outline"
            className={cn(
              "absolute flex items-center justify-center px-1 bottom-2 left-2 bg-card border-none text-[8px] w-[16px] h-[16px]",
              className,
            )}
          >
            {node.children.length}
          </Badge>
          <Folder size={18} />
        </div>
      );
    }

    if (isError) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Ban size={18} />
            </TooltipTrigger>
            <TooltipContent>
              {isError && JSON.stringify(runData?.output, null, 2)}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return (
      <div className="relative">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                {node.children && node.children.length > 0 && (
                  <Badge
                    variant="outline"
                    className="absolute flex items-center justify-center px-1 bottom-2 left-2 bg-card border-none text-green-500 text-[8px] w-[16px] h-[16px]"
                  >
                    {node.children.length}
                  </Badge>
                )}
                <File size={18} />
              </div>
            </TooltipTrigger>
            <TooltipContent>{runData?.output}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  }

  return (
    node.doc.description && (
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex gap-1 group items-center">
          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "flex items-center p-2 rounded-lg hover:bg-secondary/40 gap-2 w-fit text-left text-sm cursor-pointer",
              className,
            )}
            ref={drag as any}
          >
            {getIcon()}
            {node.doc.description}
          </button>
          <Button
            className={cn(
              "invisible group-hover:inline-flex group-hover:visible h-8",
              node.doc.isActive && "inline-flex visible",
            )}
            onClick={async () =>
              await setDocActive(
                { agentId, docId: node.doc.id },
                !node.doc.isActive,
              )
            }
            size="icon"
            variant={"ghost"}
          >
            {node.doc.isActive ? (
              <Check size={12} />
            ) : (
              <MessageSquarePlus size={12} />
            )}
          </Button>
          <Button
            className={cn(
              "invisible group-hover:inline-flex group-hover:visible h-8",
            )}
            onClick={async () => {
              await deleteDoc(node.doc.id, agentId);
            }}
            disabled={isLoading}
            size="icon"
            variant={"ghost"}
          >
            <Trash size={12} />
          </Button>
        </div>
        <CollapsibleContent className="pl-8 text-xs">
          {node.doc.kind !== "folder" && (
            <Markdown remarkPlugins={[remarkGfm]}>{node.doc.summary}</Markdown>
          )}
        </CollapsibleContent>
        <CollapsibleContent className="pl-4">
          {node.children &&
            node.children.length > 0 &&
            sortBy(node.children, [function (children) {
              const description = children?.doc?.description || "0";
              return Number(description.split(' ')[0])
            }]).map((childNode, index) => (
              <DocumentList key={index} node={childNode} agentId={agentId} />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}
