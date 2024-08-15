import {
  deleteDocument,
  editDocumentName,
  moveDocument,
} from "@/app/(main)/dataroom/actions";
import { Icon } from "@/app/(main)/dataroom/doc-icon";
import { Alert } from "@/components/chat/alert";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { StrippedDoc } from "@aleria/db";
import { sortBy } from "lodash";
import { ChevronDown, ChevronRight, Pen, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useDrag, useDrop } from "react-dnd";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

const buttonClassName =
  "line-clamp-1 group-hover:bg-secondary/40 hover:bg-secondary/40 group relative flex w-full cursor-pointer items-center gap-1 rounded-sm pl-1 py-2 text-left text-sm";

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
};

function File({ node, chatId, userId }: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const { doc } = node;

  const handleSaveName = (
    e: React.FocusEvent<HTMLInputElement>,
    docId: string,
    name: string | null,
  ) => {
    e.preventDefault();

    setIsEditing(false);
    if (e.target.value && e.target.value !== name) {
      editDocumentName(e.target.value, docId, userId);
    }
  };

  const handleEdit = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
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
      canDrag: () =>
        (doc.kind === "file" && !!doc.summary) || doc.kind === "url",
    }),
    [node],
  );

  const withoutExt = doc.name ? doc?.name.split(".").slice(0, -1).join("") : "";

  return (
    <Popover>
      <div className="group flex items-center pl-3 align-middle">
        <PopoverTrigger asChild>
          <div className="flex w-full items-center gap-1">
            {isEditing && doc.name ? (
              <Input
                defaultValue={withoutExt}
                autoFocus
                className="border-none bg-transparent focus-visible:ring-0"
                onBlur={(e) => handleSaveName(e, doc.id, withoutExt)}
              />
            ) : (
              <button className={buttonClassName} ref={drag as any}>
                <Icon kind={doc.kind} runId={doc.runId} summary={doc.summary} />
                {doc.name}
              </button>
            )}
            <Alert
              btn={
                <Button
                  className="hover:text-destructive text-muted-foreground/50 h-6 w-7 rounded-full hover:bg-transparent"
                  size="icon"
                  variant="ghost"
                >
                  <Trash2 size={16} />
                </Button>
              }
              title="Do you want to delete this file?"
              onAccept={async () =>
                await deleteDocument(doc.id, chatId, userId)
              }
            />

            <Button
              size="icon"
              variant="ghost"
              className="hover:text-primary text-muted-foreground/50 h-6 w-7 rounded-full hover:bg-transparent"
              onClick={(e) => handleEdit(e)}
            >
              <Pen size={14} />
            </Button>
          </div>
        </PopoverTrigger>
      </div>
      {!!doc.summary && (
        <PopoverContent className="max-h-96 overflow-scroll md:w-[48rem]">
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

function Folder({ node, chatId, userId }: Props) {
  const { doc } = node;

  const [open, setOpen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const handleSaveName = (
    e: React.FocusEvent<HTMLInputElement>,
    docId: string,
    name: string | null,
  ) => {
    e.preventDefault();

    setIsEditing(false);
    if (e.target.value && e.target.value !== name) {
      editDocumentName(e.target.value, docId, userId);
    }
  };

  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: "doc",
      drop: (item: DocNode) => {
        moveDocument(item.doc.id, doc.filePath, chatId, userId);
        setOpen(true);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [node],
  );

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="flex w-full items-center gap-1">
        <button
          onClick={() => !isEditing && setOpen && setOpen(!open)}
          className="hover:text-primary pl-3"
        >
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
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

          {isEditing && doc.name ? (
            <Input
              defaultValue={doc.name}
              autoFocus
              className="border-none bg-transparent focus-visible:ring-0"
              onBlur={(e) => handleSaveName(e, doc.id, doc?.name)}
            />
          ) : (
            <p>{doc.name}</p>
          )}
        </Link>
        {!chatId && (
          <>
            <Alert
              btn={
                <Button
                  className="hover:text-destructive text-muted-foreground/50 h-6 w-7 rounded-full hover:bg-transparent"
                  size="icon"
                  variant="ghost"
                >
                  <Trash2 size={16} />
                </Button>
              }
              title="Do you want to delete this folder and app?"
              onAccept={async () =>
                await deleteDocument(doc.id, chatId, userId)
              }
            />

            <Button
              size="icon"
              variant="ghost"
              className="hover:text-primary text-muted-foreground/50 h-6 w-7 rounded-full hover:bg-transparent"
              onClick={() => setIsEditing(true)}
            >
              <Pen size={14} />
            </Button>
          </>
        )}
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

  if (doc.kind === "file" || doc.kind === "url") {
    return <File node={node} chatId={chatId} userId={userId} />;
  }

  if (doc.kind === "folder") {
    return <Folder node={node} chatId={chatId} userId={userId} />;
  }
}
