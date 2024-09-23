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
import { SelectContext } from "@/lib/chat/select";
import { DbOrClientMessage } from "@/lib/chat/use-chat";
import { extractResponseWithoutActions } from "@/lib/extractJsonFields";
import logger from "@/lib/logger";
import { useSocket } from "@/lib/socket/client";
import { Chat, Model, User } from "@aleria/db";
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

  return (
    <>
      <div className="flex w-max flex-col">
        <div
          className={cn(
            "prose prose-slate dark:prose-invert bg-muted/50 max-w-[90vw] rounded-3xl px-3 py-2 md:max-w-[655px]",
            isUser &&
              "bg-primary text-primary-foreground overflow-x-auto whitespace-pre-wrap",
            className,
          )}
        >
          {children}
        </div>
      </div>
      {email && (
        <p className="text-muted-foreground/50 rounded-full px-3 pt-1 text-xs">
          {email}
        </p>
      )}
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
}: Props) {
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

  const showEditBtn = isUser && userId === me?.id && !isSelecting;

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
            "flex max-w-[90vw] items-end align-top",
            isUser && userId === me?.id
              ? "ml-auto items-center align-middle"
              : "mr-auto",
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
            <div className="relative flex w-full">
              {/* "absolute top-3.5 hidden",
                  isSelecting && "items-center justify-center md:flex",
                  isUser && !isAi && "-right-7",
                  isAi && !isUser && "-left-7", */}

              <div
                className={cn(
                  "invisible top-3.5 md:absolute",
                  isSelecting && "visible cursor-pointer",
                  "ml-auto mr-1 mt-3.5 md:m-0",
                  isUser && !isAi && "md:-right-7",
                  isAi && !isUser && "md:-left-7",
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
                  isUser && !isAi && "-right-10",
                  isAi && !isUser && "-left-10",
                )}
              >
                {timestamp && format(new Date(timestamp), "HH:mm")}
              </p>
              {isSelecting ? (
                <MessageBox
                  role={role}
                  className={cn(
                    className,
                    isSelected &&
                      (isUser ? "bg-muted text-card-foreground" : "bg-muted"),
                  )}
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
                                <Reply size={14} className="mr-2" />
                                Reply
                              </ContextMenuItem> */}
                        {showEditBtn && (
                          <ContextMenuItem
                            onClick={() => startEdit(content, index)}
                          >
                            <Pencil size={14} className="mr-2" />
                            Edit
                          </ContextMenuItem>
                        )}
                        <ContextMenuItem
                          onClick={() => navigator.clipboard.writeText(content)}
                        >
                          <Copy size={14} className="mr-2" />
                          Copy Text
                        </ContextMenuItem>
                        <ContextMenuItem
                          onClick={() => remove()}
                          className="text-red-500 hover:text-red-500 focus:text-red-500"
                        >
                          <Trash size={14} className="mr-2" />
                          Delete
                        </ContextMenuItem>

                        {role !== "user" && (
                          <>
                            <ContextMenuItem onClick={() => reload()}>
                              <RefreshCcw size={14} className="mr-2" />
                              Regenerate
                            </ContextMenuItem>
                          </>
                        )}
                        {/* <ContextMenuItem>
                          <ForwardMenu
                            trigger={
                              <div className="flex items-center">
                                <Forward size={14} className="mr-2" />
                                Forward
                              </div>
                            }
                            email={user?.email}
                            chat={chat}
                          />
                        </ContextMenuItem> */}

                        <ContextMenuItem onClick={() => onSelect(id)}>
                          <CheckCircle2 size={14} className="mr-2" />
                          Select
                        </ContextMenuItem>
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
