import {
  createNewFolder,
  deleteDocument,
  downloadFile,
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
import { StrippedDoc } from "@aleria/db";
import { sortBy } from "lodash";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FolderPlus,
  Pen,
  Plus,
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

interface DropResult {
  name: string;
}

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

const buttonClassName =
  "line-clamp-1 group relative flex w-full cursor-pointer items-center gap-1.5 rounded-sm pl-1 py-1.5 text-left";

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
  preview?: boolean;
  active?: boolean;
};

function File({ node, chatId, userId, preview, active }: Props) {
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
            "hover:bg-muted/50 group flex justify-between rounded-md px-2",
            isEditing && "bg-muted/50",
          )}
        >
          <div className="flex w-full items-center gap-1">
            {isEditing ? (
              <form
                className="flex w-full items-center justify-between gap-1 ltr:pl-1 rtl:pr-1"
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
                  <button className={buttonClassName} ref={drag as any}>
                    <Icon kind={doc.kind} runId={doc.runId} />
                    <span title={doc.name} className="line-clamp-1">
                      {doc.name}
                    </span>
                  </button>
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

                    {!preview && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                        onClick={(e) => handleEdit(e)}
                      >
                        <Pen size={14} />
                      </Button>
                    )}

                    {doc.userId === userId &&
                      !preview &&
                      doc.kind === "file" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                          onClick={() => {
                            downloadFile(doc?.link);
                          }}
                        >
                          <Download size={14} />
                        </Button>
                      )}

                    {!preview && (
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
                    )}

                    {preview && !active && chatId && (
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

                    {preview && active && chatId && (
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
            )}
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

function Folder({ node, chatId, userId, preview, active }: Props) {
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
        }
        if (item.doc.kind !== "folder") {
          moveDocument(item.doc.id, doc.filePath, chatId);
        }
        setOpen(true);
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
            "hover:bg-muted/50 hover:text-primary group flex justify-between rounded-md px-2",
            isEditing && "bg-muted/50",
          )}
          ref={drag as any}
        >
          <div className="flex w-full justify-between gap-1">
            <button
              onClick={() => !isEditing && setOpen && setOpen(!open)}
              className="hover:text-primary"
            >
              {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {isEditing ? (
              <form
                className="flex w-full items-center justify-between gap-1 ltr:pl-1 rtl:pr-1"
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

                  {!isShared && !preview && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="hover:text-primary h-6 w-7 rounded-full hover:bg-transparent"
                      onClick={() => setIsEditing(true)}
                    >
                      <Pen size={14} />
                    </Button>
                  )}

                  {!isShared && !preview && (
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

                  {!preview && !isShared && (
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

                  {preview && !active && chatId && (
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

                  {preview && active && chatId && (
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
            )}
          </div>
        </div>

        <CollapsibleContent className="pl-4">
          <Button
            variant="ghost"
            onClick={() =>
              userId && createNewFolder(userId, doc.id, doc.filePath)
            }
            className="text-muted-foreground hover:bg-background hover:text-primary place-self-start px-3"
          >
            <FolderPlus size={18} className="sensitive-icon mr-1" /> create new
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
                preview={preview}
                active={active}
              />
            ))}
        </CollapsibleContent>
      </Collapsible>
    )
  );
}

export function SourceItem({ node, chatId, userId, preview, active }: Props) {
  const { doc } = node;

  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
    case "email_attachment":
      return (
        <File
          node={node}
          chatId={chatId}
          userId={userId}
          preview={preview}
          active={active}
        />
      );
    case "folder":
      return (
        <Folder
          node={node}
          chatId={chatId}
          userId={userId}
          preview={preview}
          active={active}
        />
      );
    case "chunk":
    case null:
      return;
  }
}
