import { Icon } from "@/app/(main)/dataroom/doc-icon";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { sortBy } from "lodash";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { buttonClassName, DocNode } from "./utils";

type Props = {
  node: DocNode;
  userId?: string;
};

function File({ node }: Props) {
  const { doc } = node;

  return (
    doc.name && (
      <div
        className={cn(
          "hover:bg-muted/50 group flex justify-between rounded-md",
        )}
      >
        <div className="flex w-full items-center gap-1">
          <div className="flex w-full justify-between">
            <button className={buttonClassName}>
              <Icon kind={doc.kind} runId={doc.runId} />
              <span title={doc.name} className="line-clamp-1">
                {doc.name}
              </span>
            </button>
          </div>
        </div>
      </div>
    )
  );
}

function Folder({ node, userId }: Props) {
  const { doc } = node;
  const [open, setOpen] = useState<boolean>(false);

  const isShared = userId !== doc.userId;

  return (
    doc.name && (
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="hover:bg-muted/50 hover:text-primary group flex justify-between rounded-md">
          <div className="flex w-full justify-between gap-1">
            <button
              onClick={() => setOpen && setOpen(!open)}
              className="hover:text-primary text-muted-foreground/50"
            >
              {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <>
              <div className={buttonClassName}>
                <Icon kind={doc.kind} runId={doc.runId} isOpen={open} />
                <span className="line-clamp-1" title={doc.name}>
                  {doc.name}
                </span>
              </div>

              <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                {isShared && (
                  <Badge
                    className="mx-1 font-normal md:visible"
                    variant="outline"
                  >
                    shared
                  </Badge>
                )}
              </div>
            </>
          </div>
        </div>

        <CollapsibleContent className="pl-5">
          {node.children &&
            node.children.length > 0 &&
            sortBy(node.children, [
              function (children) {
                const name = children?.doc?.name || "0";

                return Number(name.split(" ")[0]);
              },
            ]).map((childNode, index) => (
              <SourcePreview key={index} node={childNode} userId={userId} />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}

export function SourcePreview({ node, userId }: Props) {
  const { doc } = node;

  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
    case "email_attachment":
      return <File node={node} userId={userId} />;
    case "folder":
      return <Folder node={node} userId={userId} />;
    case "csv":
      return <File node={node} userId={userId} />;
    case "chunk":
    case null:
      return;
  }
}
