"use client";

import { Button } from "@/components/ui/button";
import { cn, determineRows } from "@/lib/utils";
import { ChatKind, ChatRoles, ExtendedMessage } from "@aleria/db";
import {
  Check,
  CheckCircle2,
  Copy,
  MoreVerticalIcon,
  Pencil,
  Trash,
  X,
} from "lucide-react";
export { type MessageChunk } from "@aleria/db";

import { AutoTextarea } from "@/components/chat/auto-textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "@/i18n/provider";
import { SelectContext } from "@/lib/chat/select";
import { useModel } from "@/lib/model-context";
import { useSocket } from "@/lib/socket/client";
import Link from "next/link";
import {
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export function UserMessage({
  content,
  user,
  isCollab,
  id,
  chatId,
  setMessages,
  timestamp,
  rights,
  forwardedFromChatId,
  kind,
}: ExtendedMessage & {
  isCollab?: boolean;
  setMessages: Dispatch<SetStateAction<ExtendedMessage[]>>;
  rights: ChatRoles;
  kind?: ChatKind | null;
}) {
  const { socket } = useSocket();
  const { model } = useModel();
  const t = useTranslations();

  const {
    ds,
    setSelecting,
    setIds,
    isSelecting,
    ids,
    onSelect,
    toggleMsg,
    chatList,
  } = useContext(SelectContext);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current as unknown as HTMLElement;
    if (!element || !ds) return;

    ds.addSelectables(element);
  }, [ds, ref]);

  useEffect(() => {
    if (!ds) return;

    const subscriber = ds.subscribe("DS:end", ({ items }) => {
      const ids = items.map((item) => item.id);

      setIds(ids);
      setSelecting(true);
    });

    return () => ds.unsubscribe("DS:end", undefined, subscriber!);
  }, [ds, id, content, setIds, setSelecting]);

  const forwardOrigin =
    forwardedFromChatId === "feed"
      ? "feed"
      : chatList?.find(({ id }) => id === forwardedFromChatId)?.name;

  const [editing, setEditing] = useState(false);
  const [editedContent, setEditedContent] = useState<string>(content || "");

  const handleSaveEdit = async () => {
    if (editedContent !== content && editedContent.length > 0) {
      try {
        setEditing(false);
        const payload = {
          chatId,
          content: editedContent,
          messageId: id,
          chatKind: kind,
          model,
        };

        setMessages((oldMessages) =>
          oldMessages.slice(
            0,
            oldMessages.findIndex((message) => message.id === id),
          ),
        );
        // zynarc will save us
        socket?.emit("message_edited", payload);
      } catch (error) {
        console.error("error occured while setting new history: ", { error });
        throw error;
      }
    }
  };

  const remove = async () => {
    try {
      const payload = {
        id,
      };

      setMessages((messages) => {
        const indexToRemove = messages.findIndex(
          (message) => message.id === id,
        );

        return [
          ...messages.slice(0, indexToRemove),
          ...messages.slice(indexToRemove + 1),
        ];
      });

      socket?.emit("message_removed", payload);
    } catch (error) {
      console.error("error occured while deleting message: ", { error });
      throw error;
    }
  };

  const rows = determineRows(content || "");

  const isSelected = ids.includes(id);

  const forwardOriginLink =
    forwardedFromChatId === "feed" ? "/feed" : `/chats/${forwardedFromChatId}`;

  return (
    <div className={cn(!isCollab && "ms-auto")}>
      {isCollab && (
        <p className="mb-1 rounded-full ps-1 text-xs text-blue-500">
          {user?.email.split("@")[0]}
        </p>
      )}

      <div className="group flex gap-1">
        {!isCollab && !editing && (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="hover:text-primary text-muted-foreground/70 md:text-foreground sticky top-11 mt-1 w-4 hover:bg-transparent group-hover:visible md:invisible"
              >
                <MoreVerticalIcon size={16} />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="bg-background w-40"
              align="start"
              alignOffset={20}
              sideOffset={4}
            >
              <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
                {t.formatDate(timestamp, "dd MMM, HH:mm")}
              </DropdownMenuLabel>

              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(content || "")}
              >
                <Copy size={14} className="me-2" />
                {t.copyText}
              </DropdownMenuItem>
              {rights !== "read" && (
                <>
                  <DropdownMenuItem onClick={() => setEditing(true)}>
                    <Pencil size={14} className="me-2" />
                    {t.edit}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => remove()}
                    className="text-red-500 hover:text-red-500 focus:text-red-500"
                  >
                    <Trash size={14} className="me-2" />
                    {t.delete}
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => onSelect(id)}>
                    <CheckCircle2 size={14} className="me-2" />
                    {t.select}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {editing ? (
          <AutoTextarea
            className="text-primary-foreground prose prose-slate bg-primary dark:prose-invert w-[655px] rounded-3xl border-none px-3 py-2 leading-7"
            rows={rows}
            autoFocus
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
          />
        ) : (
          <div
            dir="auto"
            ref={ref}
            id={id}
            className={cn(
              "user-message bg-primary dark:prose-invert text-primary-foreground flex w-max max-w-[90vw] flex-col items-center justify-center overflow-x-auto whitespace-pre-wrap break-all rounded-3xl px-3 py-2 md:max-w-[655px]",
              !isCollab && "ms-auto",
              isCollab && "bg-blue-400 text-blue-900",
              isSelected && "ds-selected ds-hover",
            )}
          >
            {forwardOrigin && (
              <Link
                href={forwardOriginLink}
                className={cn(
                  "mb-1 block text-xs",
                  isCollab && "items-start pe-0 ps-1 text-left",
                )}
              >
                forwarded from /{forwardOrigin}
              </Link>
            )}

            {content}
          </div>
        )}
      </div>

      {editing && (
        <div className="flex gap-2 ps-2 pt-2">
          <Button
            onClick={handleSaveEdit}
            size="icon"
            variant="ghost"
            className="hover:text-primary h-4 w-4 hover:bg-transparent group-hover:visible"
          >
            <Check size={16} />
          </Button>
          <Button
            onClick={() => setEditing(false)}
            size="icon"
            variant="ghost"
            className="hover:text-primary h-4 w-4 hover:bg-transparent group-hover:visible"
          >
            <X size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}
