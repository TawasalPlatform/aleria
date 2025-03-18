import {
  createNewFolder,
  deleteDocument,
  editDocumentName,
  moveDirectory,
  moveDocument,
  setDocActive,
  setFolderActive,
  syncDatabase,
} from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";
import { Alert } from "@/components/chat/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn, copyToClipboard } from "@/lib/utils";
import { sortBy } from "lodash";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  FolderPlus,
  Pen,
  RefreshCw,
  Star,
  StarOff,
  X,
} from "lucide-react";
import Link from "next/link";
import path from "path";
import { useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { repinChat } from "../notes/actions";
import { buttonClassName, DocNode } from "./utils";

interface DropResult {
  name: string;
}

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
};

function File({ node, chatId, userId }: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const { doc } = node;

  function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    if (name) {
      editDocumentName(name, doc.id, userId, doc?.kind);
    }
    setIsEditing(false);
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
      end: async (item, monitor) => {
        const dropResult = monitor.getDropResult<DropResult>();

        if (item && dropResult && dropResult.name === "Dustbin" && chatId) {
          await setDocActive({ chatId, docId: doc.id }, true);
        }
      },
    }),
    [node],
  );
  const ext = doc?.name && path.parse(doc?.name).ext.toLowerCase();
  const withoutExt = doc?.name && ext ? doc.name.split(ext).join("") : doc.name;

  return (
    doc.name && (
      <Popover>
        <div
          className={cn(
            "hover:bg-muted/50 group ml-5 flex justify-between rounded-md",
            isEditing && "bg-muted/50",
            doc.kind === "csv" && "text-orange-500",
          )}
        >
          <div className="flex w-full items-center gap-1.5">
            {isEditing ? (
              <form
                className="flex w-full items-center justify-between gap-2 ltr:pl-1 rtl:pr-1"
                action={updateName}
              >
                <Icon kind={doc.kind} runId={doc.runId} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="w-full rounded-md bg-transparent py-1.5 focus:outline-0"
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
                  {ext === ".docx" || ext === ".doc" ? (
                    <Link href={`/docx/${doc.id}`}>
                      <button className={buttonClassName} ref={drag as any}>
                        <Icon kind={doc.kind} runId={doc.runId} />
                        <span title={doc.name} className="line-clamp-1">
                          {doc.name}
                        </span>
                      </button>
                    </Link>
                  ) : (
                    <button className={buttonClassName} ref={drag as any}>
                      <Icon kind={doc.kind} runId={doc.runId} />
                      <span title={doc.name} className="line-clamp-1">
                        {doc.name}
                      </span>
                      {doc.kind === "csv" && userId === doc.userId && (
                        <Button
                          size="sm"
                          className="ml-1 h-auto px-2 py-px"
                          asChild
                        >
                          <Link href={`/csv/${doc.id}`}>
                            convert to aleria table <ChevronRight size={18} />
                          </Link>
                        </Button>
                      )}
                    </button>
                  )}
                </PopoverTrigger>

                {doc.userId == userId && (
                  <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                    {doc.kind == "sqlconnection" && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                        onClick={() => syncDatabase(doc.id, userId)}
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

                    {doc.userId === userId && doc.kind === "file" && (
                      <Link
                        href={`${process.env.NEXT_PUBLIC_WS_API_URL}/docs/doc/${doc.id}/download`}
                        className="hover:text-primary flex h-6 w-7 items-center justify-center rounded-full hover:bg-transparent"
                      >
                        <Download size={14} />
                      </Link>
                    )}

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
                      title="do you want to delete this file?"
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

        {!!doc.summary && doc.kind !== "sqltable" && (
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

function Folder({ node, chatId, userId }: Props) {
  const { doc } = node;

  const [open, setOpen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function updateName(formData: FormData) {
    const name = formData.get("name") as string;

    if (name && name !== doc.name) {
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

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "doc",
      drop: (item: DocNode) => {
        const canDrop = !isShared && item.doc.userId === userId;
        if (item.doc.kind === "folder" && canDrop) {
          moveDirectory(item.doc.id, doc.filePath, chatId, userId);
          setOpen(true);
        }
        if (item.doc.kind !== "folder" && canDrop) {
          moveDocument(item.doc.id, doc.filePath, chatId);
          setOpen(true);
        }
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [node],
  );

  const isShared = userId !== doc.userId;

  return (
    doc.name && (
      <Collapsible open={open} onOpenChange={setOpen}>
        <div
          className={cn(
            "hover:bg-muted/50 hover:text-primary group flex justify-between rounded-md",
            isEditing && "bg-muted/50",
          )}
          ref={drag as any}
        >
          <div className="flex w-full justify-between gap-1">
            <button
              onClick={() => !isEditing && setOpen && setOpen(!open)}
              className="hover:text-primary text-muted-foreground/50"
            >
              {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {isEditing ? (
              <form
                className="flex w-full items-center justify-between gap-1.5 ltr:pl-1 rtl:pr-1"
                action={updateName}
              >
                <Icon kind={doc.kind} runId={doc.runId} isOpen={open} />
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="w-full rounded-md bg-transparent py-1.5 focus:outline-0"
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
                  <Icon kind={doc.kind} runId={doc.runId} isOpen={open} />
                  <span className="line-clamp-1" title={doc.name}>
                    {doc.name}
                  </span>
                </Link>

                <div className="text-muted-foreground/50 flex items-center align-middle group-hover:visible md:invisible">
                  {isShared && (
                    <Badge
                      className="mx-1 font-normal md:visible"
                      variant="outline"
                    >
                      shared
                    </Badge>
                  )}

                  {!isShared && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                      onClick={() => setIsEditing(true)}
                    >
                      <Pen size={14} />
                    </Button>
                  )}

                  {!isShared && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-7 rounded-full hover:bg-transparent hover:text-yellow-500"
                      onClick={() => doc.id && repinChat(doc.id, userId)}
                    >
                      {doc.isPinned ? (
                        <StarOff size={18} />
                      ) : (
                        <Star size={18} />
                      )}
                    </Button>
                  )}

                  {!isShared && (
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
                      title="delete this folder and all history?"
                      onAccept={async () =>
                        await deleteDocument(doc.id, chatId, userId)
                      }
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <CollapsibleContent className="pl-5">
          <Button
            variant="ghost"
            onClick={() =>
              userId && createNewFolder(userId, doc.id, doc.filePath)
            }
            className="text-muted-foreground hover:bg-background hover:text-primary ml-5 gap-1.5 place-self-start px-1"
          >
            <FolderPlus size={18} className="sensitive-icon" /> create new
            folder
          </Button>
          {node.children &&
            node.children.length > 0 &&
            sortBy(node.children, [
              function (children) {
                const name = children?.doc?.name || "0";

                return Number(name.split(" ")[0]);
              },
            ]).map((childNode, index) => (
              <SourceItem
                key={index}
                node={childNode}
                chatId={chatId}
                userId={userId}
              />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}

export function SourceItem({ node, chatId, userId }: Props) {
  const { doc } = node;

  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
    case "email_attachment":
      return <File node={node} chatId={chatId} userId={userId} />;
    case "folder":
      return <Folder node={node} chatId={chatId} userId={userId} />;
    case "csv":
      return <File node={node} chatId={chatId} userId={userId} />;
    case "chunk":
    case null:
      return;
  }
}
