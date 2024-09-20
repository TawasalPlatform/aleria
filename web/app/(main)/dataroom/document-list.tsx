"use client";

import { setDocActive, setFolderActive } from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";

import { StrippedDoc, docs } from "@aleria/db";

import { sortBy } from "lodash";
import { Plus, X } from "lucide-react";
import { useState } from "react";

import { useDrag } from "react-dnd";

interface DropResult {
  name: string;
}

export type Doc = typeof docs.$inferSelect;

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

const buttonClassName =
  "line-clamp-1 group-hover:bg-secondary/40 hover:bg-secondary/40 group relative flex w-full cursor-pointer items-center gap-2 rounded-sm pl-2 py-2 text-left text-sm";

type Props = {
  active?: boolean;
  node: DocNode;
  chatId?: string;
  userId?: string;
};

function File({ node, active, chatId }: Props) {
  const { doc } = node;

  const [{}, drag] = useDrag(() => ({
    type: "doc",
    item: node,
    end: async (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();

      if (item && dropResult && chatId) {
        if (chatId) {
          await setDocActive({ chatId, docId: doc.id }, !active);
        }
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
  }));

  return (
    <p className="group flex items-center align-middle">
      <button className={buttonClassName} ref={drag as any}>
        <Icon kind={doc.kind} runId={doc.runId} summary={doc.summary} />

        {doc.name}
      </button>
      {(!!doc.summary || doc.kind === "url") && (
        <Button
          className="hover-none:inline-flex group-hover:bg-secondary/40 text-muted-foreground invisible ml-1 h-9 rounded-sm transition-opacity group-hover:visible"
          onClick={async () => {
            if (chatId) {
              await setDocActive({ chatId, docId: doc.id }, !active);
            }
          }}
          size="icon"
          variant="ghost"
        >
          {active ? <X size={16} /> : <Plus size={16} />}
        </Button>
      )}
    </p>
  );
}

function Folder({ node, active, chatId, userId }: Props) {
  const { doc } = node;

  const [open, setOpen] = useState(false);

  const [{}, drag] = useDrag(() => ({
    type: "doc",
    item: node,
    end: async (item, monitor) => {
      const dropResult = monitor.getDropResult<DropResult>();

      if (item && dropResult && chatId) {
        if (chatId) {
          await setFolderActive({ chatId, folderId: doc.id, userId });
        }
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      handlerId: monitor.getHandlerId(),
    }),
  }));

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <button
        onClick={() => setOpen && setOpen(!open)}
        className={buttonClassName}
        ref={drag as any}
      >
        <Icon
          kind={doc.kind}
          runId={doc.runId}
          summary={doc.summary}
          isOpen={open}
        />

        {doc.name}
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
            <DocumentList key={index} node={childNode} chatId={chatId} />
          ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function DocumentList({ node, active, chatId, userId }: Props) {
  const { doc } = node;

  if (
    doc.kind === "file" ||
    doc.kind === "url" ||
    doc.kind === "sqltable" ||
    doc.kind === "sqlconnection"
  ) {
    return <File node={node} chatId={chatId} active={active} />;
  }

  if (doc.kind === "folder") {
    return <Folder node={node} chatId={chatId} userId={userId} />;
  }
}
