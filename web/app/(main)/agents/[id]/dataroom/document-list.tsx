"use client";

import { setDocActive } from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { StrippedDoc, docs } from "@aleria/db";

import { sortBy } from "lodash";
import { Plus, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDrag } from "react-dnd";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface DropResult {
  name: string;
}

export type Doc = typeof docs.$inferSelect;

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

const buttonClassName =
  "line-clamp-1 group-hover:bg-secondary/40 group relative flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-left text-sm";

type Props = {
  agentId: string;
  active?: boolean;
  node: DocNode;
  userId?: string;
};

function File({ node, agentId, active }: Props) {
  const { doc } = node;

  const [{}, drag] = useDrag(() => ({
    type: "doc",
    item: node,
    end: async (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();

      if (item && dropResult && agentId) {
        await setDocActive({ agentId, docId: doc.id }, true);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
    canDrag: () => doc.kind === "file" && !!doc.summary,
  }));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <p className="group flex items-center align-middle">
          <button className={buttonClassName} ref={drag as any}>
            <Icon kind={doc.kind} runId={doc.runId} summary={doc.summary} />

            {doc.name}
          </button>
          {!!doc.summary && (
            <Button
              className="hover-none:inline-flex group-hover:bg-secondary/40 text-muted-foreground -mr-2 ml-1 hidden h-9 rounded-sm group-hover:inline-flex"
              onClick={async (e) => {
                e.preventDefault();

                await setDocActive({ agentId, docId: doc.id }, !active);
              }}
              size="icon"
              variant="ghost"
            >
              {active ? <X size={16} /> : <Plus size={16} />}
            </Button>
          )}
        </p>
      </PopoverTrigger>
      {!!doc.summary && (
        <PopoverContent className="max-h-96 w-96 overflow-scroll">
          <Markdown
            className="whitespace-pre-wrap text-sm"
            remarkPlugins={[remarkGfm]}
          >
            {doc.summary}
          </Markdown>
        </PopoverContent>
      )}
    </Popover>
  );
}

function Folder({ node, agentId, userId }: Props) {
  const { doc } = node;

  const params = useSearchParams();
  const pathParam = params.get("path");
  const path = decodeURI(pathParam || "").split("/");
  const inPath = path.includes(doc.id);
  const [open, setOpen] = useState(inPath);

  return (
    <Collapsible open={open || doc.name === userId} onOpenChange={setOpen}>
      <button
        onClick={() => setOpen && setOpen(!open)}
        className={buttonClassName}
      >
        <Icon
          kind={doc.kind}
          runId={doc.runId}
          summary={doc.summary}
          isOpen={open}
        />

        {doc.name === userId ? "My Files" : doc.name}
      </button>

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
  );
}

export default function DocumentList({ node, agentId, active, userId }: Props) {
  const { doc } = node;

  if (doc.kind === "file") {
    return <File node={node} agentId={agentId} active={active} />;
  }

  if (doc.kind === "folder") {
    return <Folder node={node} agentId={agentId} userId={userId} />;
  }
}
