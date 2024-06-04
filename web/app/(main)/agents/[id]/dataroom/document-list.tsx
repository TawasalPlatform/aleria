"use client";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useState } from "react";

import { useRunDetails } from "@trigger.dev/react";

import { Ban, File, Folder, FolderOpen } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { setDocActive } from "@/app/(main)/agents/[id]/dataroom/actions";
import { ItemTypes } from "@/components/chat";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSocket } from "@/lib/chat/socket";
import { StrippedDoc, docs } from "@aleria/db";
import { sortBy } from "lodash";
import { useDrag } from "react-dnd";

interface DropResult {
  name: string;
}

export type Doc = typeof docs.$inferSelect;

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

export default function DocumentList({
  node,
  agentId,
}: {
  node: DocNode;
  agentId?: string;
}) {
  const [{}, drag] = useDrag(() => ({
    type: ItemTypes.doc,
    item: node,
    end: async (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();
      if (item && dropResult && agentId) {
        await setDocActive({ agentId, docId: node.doc.id }, true);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
  }));
  const router = useRouter();

  const params = useSearchParams();
  const pathParam = params.get("path");
  const path = decodeURI(pathParam || "").split("/");
  const inPath = path.includes(node.doc.id);
  const [open, setOpen] = useState(inPath);

  const socket = useSocket();

  socket.on("dataroom:uploaded", (event) => {
    console.log(event);
    router.refresh();
  });

  socket.on("dataroom:summarized", () => {
    router.refresh();
  });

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
      if (open) return <FolderOpen size={18} className="shrink-0" />;

      return (
        <div className="relative">
          <Badge
            variant="outline"
            className={cn(
              "absolute flex items-center justify-center px-1 bottom-2 left-2 bg-card border-none text-[8px] w-[16px] h-[16px]",
              className && node.doc.kind !== "folder",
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
              <Ban size={18} className="shrink-0" />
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
                <File size={18} className="shrink-0" />
              </div>
            </TooltipTrigger>
            <TooltipContent>{runData?.output}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  }

  return (
    node.doc.name && (
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex gap-1 group items-center">
          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "flex items-center p-2 rounded-lg hover:bg-secondary/40 gap-2 w-fit text-left text-sm cursor-pointer",
              className && node.doc.kind !== "folder",
            )}
            ref={drag as any}
          >
            {getIcon()}
            {node.doc.name}
          </button>
          {/* <Button
            className={cn(
              "inline-flex h-8",
              node.doc.isActive && "inline-flex visible",
            )}
            onClick={async () => await updateAgentDocs(agentId, node.doc.id)}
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
            className={cn("inline-flex h-8")}
            onClick={async () => {
              await deleteDoc(node.doc.id, agentId);
            }}
            size="icon"
            variant={"ghost"}
          >
            <Trash size={12} />
          </Button> */}
        </div>
        <CollapsibleContent className="pl-8 text-xs">
          {node.doc.kind !== "folder" && (
            <Markdown remarkPlugins={[remarkGfm]}>{node.doc.summary}</Markdown>
          )}
        </CollapsibleContent>
        <CollapsibleContent className="pl-4">
          {node.children &&
            node.children.length > 0 &&
            sortBy(node.children, [
              function (children) {
                const name = children?.doc?.name || "0";
                return Number(name.split(" ")[0]);
              },
            ]).map((childNode, index) => (
              <DocumentList key={index} node={childNode} agentId={agentId} />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}
