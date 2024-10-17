"use client";

import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Circle,
  Copy,
  Pencil,
  RefreshCcw,
  Trash,
} from "lucide-react";
import { Dispatch, PropsWithChildren, SetStateAction, useContext } from "react";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { CodeBlock, Pre } from "@/components/chat/code-block";
import { MessageEdit } from "@/components/chat/message-edit";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useTranslations } from "@/i18n/provider";
import { SelectContext } from "@/lib/chat/select";
import { DbOrClientMessage } from "@/lib/chat/use-chat";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import logger from "@/lib/logger";
import { useSocket } from "@/lib/socket/client";
import { Chat, ChatRoleKind, Model, User } from "@aleria/db";
import { format } from "date-fns";
import Link from "next/link";
import { PluggableList } from "react-markdown/lib";

export const MessageBox = ({
  children,
  role,
  className,
  email,
}: PropsWithChildren<{
  role: string;
  className?: string | undefined;
  email?: string | undefined;
}>) => {
  const isUser = role === "user";
  const isOwn = isUser && !email;

  return (
    <>
      {email && (
        <p className="mb-1 rounded-full px-3 text-xs text-blue-500">
          {email.split("@")[0]}
        </p>
      )}
      <div className="flex w-max flex-col">
        <div
          dir="auto"
          className={cn(
            "prose prose-slate dark:prose-invert bg-muted/50 max-w-[90vw] overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]",
            isOwn && "bg-primary text-primary-foreground",
            isUser && email && "whitespace-pre-wrap bg-blue-400 text-blue-900",
            isUser && "whitespace-pre-wrap",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </>
  );
};

type Props = {
  id?: string;
  content: string;
  role: string;
  isEditing: boolean;
  isLoading: boolean;
  index: number;
  editedMsgIndex: number;
  teamId?: string;
  chat?: Chat;
  userId?: string | null;
  user?: { email: string } | null;
  setIsEditing: Dispatch<SetStateAction<boolean>>;
  startEdit: (message: string, index: number) => void;
  className?: string;
  model: Model;
  timestamp?: string;
  me?: User;
  setMessages: React.Dispatch<React.SetStateAction<DbOrClientMessage[]>>;
  forwardedFromChatId?: string | null;
  rights: ChatRoleKind;
};

export const remarkPlugins = [
  remarkGfm,
  // remarkCitePlugin,
  [remarkMath, { singleDollarTextMath: false }],
] as PluggableList;

export const rehypePlugins = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
] as PluggableList;

const mdComponents = {
  pre: Pre,
  code: CodeBlock,
  // cite: Citation,
  img: (props: any) => {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt="generated-image"
        {...props}
        className="not-prose my-1 rounded-2xl"
      />
    );
  },
};

export function Message({
  id = "",
  content,
  role,
  isEditing,
  index,
  editedMsgIndex,
  chat,
  setIsEditing,
  startEdit,
  teamId,
  className,
  userId,
  user,
  model,
  timestamp,
  me,
  setMessages,
  forwardedFromChatId,
  rights,
}: Props) {
  const t = useTranslations();
  const { socket } = useSocket();
  const contentWithoutActions = extractResponseWithoutActions(content).trim();

  const { isSelecting, ids, selectMsg, onSelect, chatList } =
    useContext(SelectContext);
  const isSelected = ids.includes(id);
  const forwardOrigin =
    forwardedFromChatId === "feed"
      ? "feed"
      : chatList?.find(({ id }) => id === forwardedFromChatId)?.name;

  const isUser = role === "user";
  const isAi = role === "assistant" || role === "reflection";

  const showEditingMsg =
    isEditing && index === editedMsgIndex && isUser && userId === me?.id;

  const showEditBtn =
    isUser && userId === me?.id && !isSelecting && !forwardedFromChatId;

  const remove = async () => {
    try {
      const payload = {
        id,
        model,
        userId,
        chatId: id,
      };

      socket?.emit("message_removed", payload);
    } catch (error) {
      logger.error("error occured while deleting message: ", { error });
      throw error;
    }
  };

  const reload = async () => {
    try {
      const payload = {
        chatId: chat?.id,
        messageId: id,
        model,
        teamId,
        userId,
        chatKind: chat?.kind,
      };

      setMessages((oldMessages) => {
        const targetMessage = oldMessages.findIndex((m) => m.id === id);
        const sliceToTarget = oldMessages.slice(0, targetMessage);

        const lastUserMessageIndex = sliceToTarget.findLastIndex(
          (m) => m.role === "user",
        );

        return oldMessages.slice(0, lastUserMessageIndex);
      });

      socket?.emit("message_reload", payload);
    } catch (error) {
      logger.error("error occured while reloading message: ", { error });
      throw error;
    }
  };

  const email = isUser && userId !== me?.id ? user?.email : undefined;

  return (
    <div
      className={cn("group flex flex-col", isSelecting && "cursor-pointer")}
      onClick={() => selectMsg(id)}
    >
      {showEditingMsg ? (
        <MessageEdit
          id={id}
          content={content}
          setIsEditing={setIsEditing}
          chat={chat}
          model={model}
          teamId={teamId}
          setMessages={setMessages}
        />
      ) : (
        <div
          className={cn(
            "flex max-w-[90vw]",
            isUser && userId === me?.id
              ? "justify-end align-middle"
              : "justify-start align-top",
          )}
        >
          <div
            className={cn(
              "relative flex items-center gap-2",
              forwardedFromChatId &&
                !isSelecting &&
                "border-primary border-l-2 pl-1",
            )}
          >
            <div className="relative flex w-full gap-1">
              <div
                className={cn(
                  "top-3.5 hidden md:absolute",
                  "mt-3.5 md:m-0",
                  isSelecting && "block cursor-pointer",
                  isUser && !isAi && "ltr:-right-7 rtl:-left-7",
                  isAi && !isUser && "ltr:-left-7 rtl:-right-7",
                )}
              >
                {isSelected ? (
                  <CheckCircle2
                    size={18}
                    className="text-background fill-primary border-primary"
                  />
                ) : (
                  <Circle size={18} className="text-primary border-primary" />
                )}
              </div>

              <p
                className={cn(
                  "text-muted-foreground/50 invisible absolute top-3.5 hidden text-xs md:block",
                  !isSelecting && "group-hover:visible",
                  isUser && !isAi && "ltr:-right-10 rtl:-left-10",
                  isAi && !isUser && "ltr:-left-10 rtl:-right-10",
                )}
              >
                {timestamp && format(new Date(timestamp), "HH:mm")}
              </p>
              {isSelecting ? (
                <MessageBox
                  role={role}
                  className={cn(className, isSelected && !isUser && "bg-muted")}
                  email={email}
                >
                  {isUser && <div>{content}</div>}

                  {isAi && (
                    <Markdown
                      key={index}
                      remarkPlugins={remarkPlugins}
                      rehypePlugins={rehypePlugins}
                      components={mdComponents}
                    >
                      {contentWithoutActions}
                    </Markdown>
                  )}
                </MessageBox>
              ) : (
                <>
                  {contentWithoutActions.length > 0 && (
                    <ContextMenu>
                      <ContextMenuTrigger className="flex flex-col">
                        {forwardOrigin && (
                          <Link
                            href={
                              forwardedFromChatId === "feed"
                                ? "/feed"
                                : `/chats/${forwardedFromChatId}`
                            }
                            className={cn("text-primary mb-1 ml-1 text-sm")}
                          >
                            forwarded from /{forwardOrigin}
                          </Link>
                        )}
                        <MessageBox
                          role={role}
                          className={cn(
                            className,
                            isSelected && !isUser && "bg-muted",
                          )}
                          email={email}
                        >
                          {isUser && content}

                          {isAi && (
                            <Markdown
                              key={index}
                              remarkPlugins={remarkPlugins}
                              rehypePlugins={rehypePlugins}
                              components={mdComponents}
                            >
                              {contentWithoutActions}
                            </Markdown>
                          )}
                        </MessageBox>
                      </ContextMenuTrigger>
                      <ContextMenuContent className="bg-background w-40">
                        {/* <ContextMenuItem>
                                <Reply size={14} className="me-2" />
                                Reply
                              </ContextMenuItem> */}
                        <ContextMenuItem
                          onClick={() => navigator.clipboard.writeText(content)}
                        >
                          <Copy size={14} className="me-2" />
                          {t.chat.context.copyText}
                        </ContextMenuItem>
                        {rights === "chat" && (
                          <>
                            {showEditBtn && (
                              <ContextMenuItem
                                onClick={() => startEdit(content, index)}
                              >
                                <Pencil size={14} className="me-2" />
                                {t.chat.context.edit}
                              </ContextMenuItem>
                            )}
                            <ContextMenuItem
                              onClick={() => remove()}
                              className="text-red-500 hover:text-red-500 focus:text-red-500"
                            >
                              <Trash size={14} className="me-2" />
                              {t.chat.context.delete}
                            </ContextMenuItem>

                            {role !== "user" && (
                              <>
                                <ContextMenuItem onClick={() => reload()}>
                                  <RefreshCcw size={14} className="me-2" />
                                  {t.chat.context.regenerate}
                                </ContextMenuItem>
                              </>
                            )}

                            <ContextMenuItem onClick={() => onSelect(id)}>
                              <CheckCircle2 size={14} className="me-2" />
                              {t.chat.context.select}
                            </ContextMenuItem>
                          </>
                        )}
                        {/* <ContextMenuItem>
                          <ForwardMenu
                            trigger={
                              <div className="flex items-center">
                                <Forward size={14} className="me-2" />
                                Forward
                              </div>
                            }
                            email={user?.email}
                            chat={chat}
                          />
                        </ContextMenuItem> */}
                      </ContextMenuContent>
                    </ContextMenu>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
