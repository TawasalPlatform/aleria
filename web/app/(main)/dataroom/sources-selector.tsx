import { setDocActive, setFolderActive } from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { copyToClipboard } from "@/lib/utils";
import { sortBy } from "lodash";
import { ChevronDown, ChevronUp, Copy, Plus, X } from "lucide-react";
import { useState } from "react";
import { useDrag } from "react-dnd";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { buttonClassName, DocNode } from "./utils";

interface DropResult {
  name: string;
}

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
  active?: boolean;
};

function File({ node, chatId, userId, active }: Props) {
  const { doc } = node;

  const [{}, drag] = useDrag(
    () => ({
      type: "doc",
      item: node,
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
        handlerId: monitor.getHandlerId(),
      }),
      end: async (item, monitor) => {
        const dropResult = monitor.getDropResult<DropResult>();

        if (item && dropResult && dropResult.name === "Dustbin" && chatId) {
          await setDocActive({ chatId, docId: doc.id }, true);
        }
      },
    }),
    [node],
  );

  return (
    doc.name && (
      <Popover>
        <div className="hover:bg-muted/50 group flex justify-between rounded-md">
          <div className="flex w-full items-center gap-1">
            <div className="flex w-full justify-between">
              <PopoverTrigger asChild>
                <button className={buttonClassName} ref={drag as any}>
                  <Icon kind={doc.kind} runId={doc.runId} />
                  <span title={doc.name} className="line-clamp-1">
                    {doc.name}
                  </span>
                </button>
              </PopoverTrigger>
              {doc.userId == userId && (
                <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                  {!active && chatId && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                      onClick={() =>
                        setDocActive({ chatId, docId: doc.id }, true)
                      }
                    >
                      <Plus size={18} />
                    </Button>
                  )}

                  {active && chatId && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                      onClick={() =>
                        setDocActive({ chatId, docId: doc.id }, false)
                      }
                    >
                      <X size={18} />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {!!doc.summary && (
          <PopoverContent
            className="relative max-h-96 overflow-scroll md:w-[28rem]"
            align="start"
          >
            <Markdown
              className="whitespace-pre-wrap"
              remarkPlugins={[remarkGfm]}
            >
              {doc.summary}
            </Markdown>

            <Button
              className="hover:text-primary bg-card hover:bg-card absolute right-0 top-2"
              size="icon"
              variant="ghost"
              onClick={async () => await copyToClipboard(doc.summary!)}
            >
              <Copy size={16} />
            </Button>
          </PopoverContent>
        )}
      </Popover>
    )
  );
}

function Folder({ node, chatId, userId, active }: Props) {
  const { doc } = node;

  const [open, setOpen] = useState<boolean>(false);

  const [{}, drag] = useDrag(
    () => ({
      type: "doc",
      item: node,
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
        handlerId: monitor.getHandlerId(),
      }),
      end: async (item, monitor) => {
        const dropResult = monitor.getDropResult<DropResult>();

        if (item && dropResult && dropResult.name === "Dustbin" && chatId) {
          await setFolderActive({
            chatId,
            active: true,
            folderId: doc.id,
            userId,
          });
        }
      },
    }),
    [node],
  );

  const isShared = userId !== doc.userId;

  return (
    doc.name && (
      <Collapsible open={open} onOpenChange={setOpen}>
        <div
          className="hover:bg-muted/50 hover:text-primary group flex justify-between rounded-md"
          ref={drag as any}
        >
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

                {!active && chatId && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                    onClick={() =>
                      setFolderActive({
                        chatId,
                        active: true,
                        folderId: doc.id,
                        userId,
                      })
                    }
                  >
                    <Plus size={18} />
                  </Button>
                )}

                {active && chatId && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                    onClick={() =>
                      setFolderActive({
                        chatId,
                        active: false,
                        folderId: doc.id,
                        userId,
                      })
                    }
                  >
                    <X size={18} />
                  </Button>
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
              <SourceSelector
                key={index}
                node={childNode}
                chatId={chatId}
                userId={userId}
                active={active}
              />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}

export function SourceSelector({ node, chatId, userId, active }: Props) {
  const { doc } = node;

  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
    case "email_attachment":
      return (
        <File node={node} chatId={chatId} userId={userId} active={active} />
      );
    case "folder":
      return (
        <Folder node={node} chatId={chatId} userId={userId} active={active} />
      );
    case "chunk":
    case null:
      return;
  }
}
