"use client";

import { Collapsible } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

import { docs } from "@aleria/db";
import { FileIcon, FolderIcon } from "lucide-react";
import { BucketItemWithMetadata } from "minio";
import { useState } from "react";

export type Doc = typeof docs.$inferSelect;

export default function ObjectList({
  list,
}: {
  list: BucketItemWithMetadata[];
}) {
  const [open, setOpen] = useState(false);

  return list.map(({ name, etag, prefix }) => {
    const displayName =
      name?.split("/").pop() || prefix?.split("/").slice(-2)[0];

    return (
      <Collapsible key={etag} open={open} onOpenChange={setOpen}>
        <div className="group flex items-center gap-1">
          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "hover:bg-secondary/40 group flex w-full cursor-pointer items-center gap-2 rounded-lg py-2 text-left text-sm",
            )}
          >
            {prefix && (
              <FolderIcon
                size={16}
                className="text-muted-foreground/50 fill-muted-foreground shrink-0"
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
