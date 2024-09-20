import {
  deleteDocument,
  editDocumentName,
  moveDirectory,
  moveDocument,
} from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useSocket } from "@/lib/socket/client";
import { cn, copyToClipboard } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { sortBy } from "lodash";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Pen,
  RefreshCw,
  UserPlus2,
  X,
} from "lucide-react";
import Link from "next/link";
import path from "path";
import { useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

const buttonClassName =
  "line-clamp-1 group relative flex w-full cursor-pointer items-center gap-1 rounded-sm pl-1 py-2 text-left text-sm";

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
};

function File({ node, chatId, userId }: Props) {
  const socket = useSocket();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const { doc } = node;

  function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    if (name) {
      editDocumentName(name, doc.id, userId, doc?.kind);
    }
    setIsEditing(false);
  }

  function syncDatabase() {
    socket.socket?.emit("dataroom_sync_database", { id: doc.id });
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsEditing(true);
  };

  const [{}, drag] = useDrag(
    () => ({
      type: "doc",
      item: node,
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
        handlerId: monitor.getHandlerId(),
      }),
    }),
    [node],
  );
  const ext = doc?.name && path.parse(doc?.name).ext.toLowerCase();
  const withoutExt = doc?.name && ext ? doc.name.split(ext).join("") : doc.name;

  return (
    <Popover>
      <div
        className={cn(
          "hover:bg-muted/50 group flex justify-between rounded-md pl-4 pr-2 text-sm",
          isEditing && "bg-muted/50",
        )}
      >
        <div className="flex w-full items-center gap-1">
          {isEditing && doc.name ? (
            <form
              className="flex w-full items-center justify-between gap-1 pl-1"
              action={updateName}
            >
              <Icon kind={doc.kind} runId={doc.runId} summary={doc.summary} />
              <input
                id="name"
                name="name"
                type="text"
                className="w-full rounded-md bg-transparent py-2 focus:outline-0"
                defaultValue={doc.kind === "file" ? withoutExt! : doc?.name}
                autoFocus
              />
              <div className="text-muted-foreground/50 invisible flex items-center align-middle group-hover:visible">
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                >
                  <Check size={14} />
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex w-full justify-between">
              <PopoverTrigger asChild>
                <button className={buttonClassName} ref={drag as any}>
                  <Icon
                    kind={doc.kind}
                    runId={doc.runId}
                    summary={doc.summary}
                  />
                  {doc.name}
                </button>
              </PopoverTrigger>
              {doc.userId == userId && (
                <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                  {doc.kind == "sqlconnection" && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                      onClick={() => syncDatabase()}
                    >
                      <RefreshCw size={14} />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                    onClick={(e) => handleEdit(e)}
                  >
                    <Pen size={14} />
                  </Button>

                  <Alert
                    btn={
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                      >
                        <X size={18} />
                      </Button>
                    }
                    title="Do you want to delete this file?"
                    onAccept={async () =>
                      await deleteDocument(doc.id, chatId, userId)
                    }
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {!!doc.summary && (
        <PopoverContent
          className="relative max-h-96 overflow-scroll md:w-[28rem]"
          align="start"
        >
          <Markdown
            className="whitespace-pre-wrap text-sm"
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
  );
}

function Folder({ node, chatId, userId }: Props) {
  const { doc } = node;

  const [open, setOpen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    if (name) {
      const result = await editDocumentName(name, doc.id, userId, doc?.kind);
      if (result?.err) {
        toast.error(result.err);
      }
    }
    setIsEditing(false);
  }

  const [{}, drag] = useDrag(
    () => ({
      type: "doc",
      item: node,
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
        handlerId: monitor.getHandlerId(),
      }),
    }),
    [node],
  );

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "doc",
      drop: (item: DocNode) => {
        if (item.doc.kind === "folder") {
          moveDirectory(item.doc.id, doc.filePath, chatId, userId);
        } else {
          moveDocument(item.doc.id, doc.filePath, chatId, userId);
        }
        setOpen(true);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [node],
  );

  function invite() {
    copyToClipboard(window.location.href + "/" + doc.id + "/join");

    toast.success("link copied");
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        className={cn(
          "hover:bg-muted/50 group -ml-2 flex justify-between rounded-md px-2 text-sm",
          isEditing && "bg-muted/50",
        )}
        ref={drag as any}
      >
        <div className="flex w-full justify-between">
          <button
            onClick={() => !isEditing && setOpen && setOpen(!open)}
            className="hover:text-primary"
          >
            {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {isEditing && doc.name ? (
            <form
              className="flex w-full items-center justify-between gap-1 pl-1"
              action={updateName}
            >
              <Icon
                kind={doc.kind}
                runId={doc.runId}
                summary={doc.summary}
                isOpen={open}
              />
              <input
                id="name"
                name="name"
                type="text"
                className="w-full rounded-md bg-transparent py-2 focus:outline-0"
                defaultValue={doc.name!}
                autoFocus
              />
              <div className="text-muted-foreground/50 invisible flex items-center align-middle group-hover:visible">
                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                >
                  <Check size={14} />
                </Button>
              </div>
            </form>
          ) : (
            <>
              <Link
                href={`/dataroom/${doc.id}`}
                className={cn(buttonClassName, isOver && "bg-secondary")}
                ref={drop as any}
              >
                <Icon
                  kind={doc.kind}
                  runId={doc.runId}
                  summary={doc.summary}
                  isOpen={open}
                />
                <p>{doc.name}</p>
              </Link>

              <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-7 rounded-full hover:bg-transparent hover:text-blue-500"
                  onClick={invite}
                >
                  <UserPlus2 size={16} />
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                  onClick={() => setIsEditing(true)}
                >
                  <Pen size={14} />
                </Button>

                <Alert
                  btn={
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                    >
                      <X size={18} />
                    </Button>
                  }
                  title="Do you want to delete this folder and app?"
                  onAccept={async () =>
                    await deleteDocument(doc.id, chatId, userId)
                  }
                />
              </div>
            </>
          )}
        </div>
      </div>

      <CollapsibleContent className="pl-1.5">
        {node.children &&
          node.children.length > 0 &&
          sortBy(node.children, [
            function (children) {
              const name = children?.doc?.name || "0";

              return Number(name.split(" ")[0]);
            },
          ]).map((childNode, index) => (
            <AdvancedDocList
              key={index}
              node={childNode}
              chatId={chatId}
              userId={userId}
            />
          ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function AdvancedDocList({ node, chatId, userId }: Props) {
  const { doc } = node;

  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
      return <File node={node} chatId={chatId} userId={userId} />;
    case "folder":
      return <Folder node={node} chatId={chatId} userId={userId} />;
    case "chunk":
    case null:
      return;
  }
}
