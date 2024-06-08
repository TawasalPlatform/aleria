"use client";

import { Collapsible } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

import { docs } from "@aleria/db";
import { FileIcon, FolderIcon } from "lucide-react";
import { BucketItemWithMetadata } from "minio";
import { useState } from "react";

interface DropResult {
  name: string;
}

export type Doc = typeof docs.$inferSelect;

export default function ObjectList({
  list,
}: {
  list: BucketItemWithMetadata[];
}) {
  const [open, setOpen] = useState(false);

  // const [{}, drag] = useDrag(() => ({
  //   type: ItemTypes.doc,
  //   item: node,
  //   end: async (item, monitor) => {
  //     const dropResult = monitor.getDropResult<DropResult>();
  //     if (item && dropResult && agentId) {
  //       await setDocActive({ agentId, docId: node.doc.id }, true);
  //     }
  //   },
  //   collect: (monitor) => ({
  //     isDragging: monitor.isDragging(),
  //     handlerId: monitor.getHandlerId(),
  //   }),
  // }));

  return list.map(({ name, etag, prefix }) => {
    const displayName =
      name?.split("/").pop() || prefix?.split("/").slice(-2)[0];
    return (
      <Collapsible key={etag} open={open} onOpenChange={setOpen}>
        <div className="flex gap-1 group items-center">
          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "flex items-center py-2 rounded-lg group hover:bg-secondary/40 gap-2 w-full text-left text-sm cursor-pointer group",
            )}
          >
            {prefix && (
              <FolderIcon
                size={16}
                className="text-muted-foreground/50 shrink-0 fill-muted-foreground"
              />
            )}
            {name && (
              <FileIcon
                size={16}
                className="text-muted-foreground/50 shrink-0"
              />
            )}
            {displayName}
          </button>
        </div>
      </Collapsible>
    );
  });
}
