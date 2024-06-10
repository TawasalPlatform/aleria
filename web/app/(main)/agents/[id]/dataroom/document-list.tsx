"use client";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useState } from "react";

import { File, Folder, FolderOpen, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { setDocActive } from "@/app/(main)/agents/[id]/dataroom/actions";
import { ItemTypes } from "@/components/chat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  active,
  userId,
}: {
  node: DocNode;
  agentId: string;
  userId?: string;
  active?: boolean;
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
    canDrag: () => node.doc.kind === "file",
  }));
  const router = useRouter();

  const params = useSearchParams();
  const pathParam = params.get("path");
  const path = decodeURI(pathParam || "").split("/");
  const inPath = path.includes(node.doc.id);
  const [open, setOpen] = useState(inPath);

  const socket = useSocket();

  socket.on("dataroom:uploaded", () => {
    router.refresh();
  });

  // socket.on("dataroom:summarized", () => {
  //   router.refresh();
  // });

  const isSuccess = !!node.doc.summary;

  const className = cn(isSuccess && "text-green-500");

  function getIcon() {
    if (
      node.children &&
      node.children.length > 0 &&
      node.doc.kind === "folder"
    ) {
      if (open)
        return (
          <FolderOpen
            size={18}
            className="fill-muted/50 stroke-muted-foreground/70 shrink-0"
          />
        );

      return (
        <Folder
          size={18}
          className="fill-muted/50 stroke-muted-foreground/70 shrink-0"
        />
      );
    }

    return <File size={18} className="text-muted-foreground/50 shrink-0" />;
  }

  const nodeClassName = cn(
    "line-clamp-1 w-full",
    node.doc.name === userId && "font-medium",
  );

  return (
    node.doc.name && (
      <Collapsible
        open={open || node.doc.name === userId}
        onOpenChange={setOpen}
      >
        <div className="group flex items-center gap-1 px-2">
          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "hover:bg-secondary/40 group flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left text-sm",
              className && node.doc.kind !== "folder",
            )}
            ref={drag as any}
          >
            {getIcon()}
            <span title={node.doc.name} className={nodeClassName}>
              {node.doc.name === userId ? "My Files" : node.doc.name}
            </span>
          </button>
          {active && (
            <Button
              className={cn("hidden h-8 group-hover:inline-flex")}
              onClick={async () => {
                await setDocActive({ agentId, docId: node.doc.id }, false);
              }}
              size="icon"
              variant={"ghost"}
            >
              <X size={12} />
            </Button>
          )}
          {!!node?.children?.length && node.doc.kind === "file" && (
            <Badge
              variant="outline"
              className="text-muted-foreground hidden shrink-0 text-xs font-normal group-hover:inline-flex"
            >
              {node?.children?.length} pages
            </Badge>
          )}
        </div>
        <CollapsibleContent className="pl-8 text-xs">
          {node.doc.kind !== "folder" && (
            <Markdown
              className="whitespace-pre-wrap"
              remarkPlugins={[remarkGfm]}
            >
              {node.doc.summary}
            </Markdown>
          )}
        </CollapsibleContent>
        <CollapsibleContent className="pl-1.5">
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
