"use client";

import { updateMemory } from "@/app/(main)/chats/actions";
import { useUserEvents } from "@/app/(main)/feed/use-user";
import { Actions } from "@/components/chat/actions";
import { Alert } from "@/components/chat/alert";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { Hints } from "@/components/chat/hints";
import { Message } from "@/components/chat/message";
import { useChatEvents } from "@/components/chat/use-chat";
import { useScroll } from "@/components/chat/use-scroll";
import { Button } from "@/components/ui/button";
import { groupMessages } from "@/lib/chat/group-messages";
import { SelectContext } from "@/lib/chat/select";
import { useChat } from "@/lib/chat/use-chat";
import { checkChinese } from "@/lib/extractChinese";
import logger from "@/lib/logger";
import { useModel } from "@/lib/model-context";
import { useSocket } from "@/lib/socket/client";
import { cn } from "@/lib/utils";
import { Chat as ChatType, ExtendedMessage, Model, User } from "@aleria/db";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Forward,
  Minimize2,
  PauseIcon,
  Trash2,
  X,
} from "lucide-react";
import React, {
  FormEvent,
  PropsWithChildren,
  ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

type Props = PropsWithChildren<{
  id?: string;
  chat?: ChatType;
  user?: User;
  header?: ReactNode;
  feed?: boolean;
  noContainer?: boolean;
  noTextarea?: boolean;
  noAutoFocus?: boolean;
  noScrollDownOnMount?: boolean;
  defaultModel?: Model;
  teamId?: string;
  initialMessages: ExtendedMessage[];
  hints?: { title: string; description: string }[];
  chatList?: ChatType[];
}>;

const chatRoles = ["user", "assistant", "reflection"];

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export function Chat({
  chat,
  initialMessages = [],
  user,
  feed,
  hints,
  noContainer,
  noTextarea,
  noAutoFocus,
  noScrollDownOnMount,
  teamId,
  defaultModel,
  chatList,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { model: selectedModel } = useModel();
  const model = defaultModel || selectedModel;

  const { isBottom, scrollToEnd } = useScroll({
    scrollToBottomOnMount: noScrollDownOnMount ? false : true,
  });

  const { messages, handleSubmit, stop, isLoading, setMessages } = useChat({
    chatId: chat?.id || null,
    userId: user?.id,
    isActionsEnabled: true,
    teamId,
    model,
    feed,
    initialMessages,
    chatKind: chat?.kind,
    onFinish(message) {
      if (message.content && checkChinese(message.content)) {
        logger.log("detected chinese: " + message.content);
      }
    },
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [, setEditedMessage] = useState<string>("");
  const [editedMsgIndex, setEditedIndex] = useState<number>(0);

  const { isSelecting, ids, cancel, selectMsgAll } = useContext(SelectContext);

  const { socket } = useSocket();

  useChatEvents();
  useUserEvents(feed);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (isEditing) {
      return;
    }

    e.preventDefault();
    if (textareaRef.current) {
      const message = textareaRef.current.value;

      scrollToEnd();

      handleSubmit(message);
      textareaRef.current.value = "";
      textareaRef.current.style.height = "auto";
    }
  }

  const startEdit = async (message: string, index: number) => {
    setIsEditing(true);
    setEditedIndex(index);
    setEditedMessage(message);
  };

  async function onClear() {
    try {
      const payload = {
        event: "chat_cleared",
        chatId: chat?.id || null,
        ids,
      };
      socket?.emit("chat_cleared", payload);
      cancel();
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  }

  const groupedMessages = useMemo(
    () => groupMessages(messages),
    [messages],
  ) as Record<string, ExtendedMessage[]>;

  const forward = (forwardTo: string | undefined) => {
    try {
      const payload = {
        event: "forward_messages",
        forwardTo,
        chatId: chat?.id,
        ids,
      };
      socket?.emit("forward_messages", payload);
      cancel();
    } catch (err) {
      console.log("error occured while clearing history: ", err);
      throw err;
    }
  };

  return (
    <div className={cn("relative flex h-full grow flex-col pt-10")}>
      <div
        className={cn(
          "flex grow flex-col justify-end gap-3",
          !noContainer && "px-4 md:container",
          !noTextarea && "pb-4",
        )}
      >
        {!messages.length ? (
          <>{hints && <Hints hints={hints} textareaRef={textareaRef} />}</>
        ) : (
          <>
            {Object.entries(groupedMessages).map(([date, messages], i) => {
              return (
                <React.Fragment key={date + i}>
                  <p className="text-muted-foreground/50 bg-muted/30 mt-4 flex max-w-[655px] items-center self-center rounded-lg px-4 py-1 text-sm">
                    {date}
                  </p>
                  {messages.map(
                    (
                      {
                        id,
                        role,
                        content,
                        userId,
                        user: messageOwner,
                        timestamp,
                      },
                      index,
                    ) => {
                      if (content) {
                        const cleanedContent =
                          getContentWithoutFunctionCall(content);

                        return (
                          <React.Fragment key={id}>
                            {!chatRoles.includes(role) && (
                              <Actions
                                content={content}
                                name={role}
                                id={id}
                                userId={userId}
                                chatId={chat?.id}
                                noContainer={noContainer}
                                feed={feed}
                                chatKind={chat?.kind}
                              />
                            )}

                            {chatRoles.includes(role) &&
                              cleanedContent.length > 0 && (
                                <Message
                                  id={id}
                                  role={role}
                                  content={cleanedContent}
                                  isEditing={isEditing}
                                  index={index}
                                  editedMsgIndex={editedMsgIndex}
                                  userId={userId}
                                  chat={chat}
                                  teamId={teamId}
                                  setIsEditing={setIsEditing}
                                  startEdit={startEdit}
                                  isLoading={isLoading}
                                  user={messageOwner}
                                  model={model}
                                  timestamp={timestamp}
                                  me={user}
                                  setMessages={setMessages}
                                />
                              )}
                          </React.Fragment>
                        );
                      }
                    },
                  )}
                </React.Fragment>
              );
            })}
          </>
        )}
      </div>
      {user && (
        <div
          className={cn(
            "bg-background/90 sticky bottom-0 left-0 right-0 z-50 w-full backdrop-blur-sm md:bg-inherit md:backdrop-blur-none",
          )}
        >
          {!isSelecting ? (
            !noTextarea && (
              <form
                onSubmit={onSubmit}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    onSubmit(e);
                  }
                }}
                className={cn(
                  "relative left-1/2 flex -translate-x-1/2 transform items-center p-2",
                  noContainer ? "w-full px-4" : "max-w-prose",
                )}
              >
                <div className="bg-background focus-within:border-primary flex w-full items-center rounded-3xl border px-1 pl-2">
                  <Button
                    className={cn(
                      "hover:text-primary text-muted-foreground/50 absolute bottom-14 left-1/2 z-10 hidden -translate-x-1/2 transform rounded-full border-0 bg-transparent hover:bg-transparent",
                      !isBottom && "flex",
                    )}
                    variant="outline"
                    size="icon"
                    type="button"
                    onClick={scrollToEnd}
                  >
                    <ChevronDown size={20} />
                  </Button>
                  <AutoTextarea
                    placeholder="Message…"
                    className="w-full border-none"
                    rows={1}
                    autoFocus={noAutoFocus ? false : true}
                    name="message"
                    ref={textareaRef}
                  />
                  {isLoading ? (
                    <Button
                      size="icon"
                      type="button"
                      variant="secondary"
                      onClick={(e) => {
                        e.preventDefault();
                        stop();
                      }}
                      className="shrink-0 rounded-full"
                    >
                      <PauseIcon
                        size={20}
                        className="text-secondary-foreground fill-text-secondary-foreground"
                      />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      size="icon"
                      className="shrink-0 rounded-full pl-0.5"
                      disabled={isEditing}
                    >
                      <ChevronRight size={26} className="text-muted" />
                    </Button>
                  )}
                </div>
              </form>
            )
          ) : (
            <div className="bg-background border-border/50 border-t py-3">
              <div
                className={cn(
                  "grid grid-cols-3 items-center",
                  !noContainer && "md:container",
                )}
              >
                <div className="-ml-4 flex items-center gap-2">
                  <Alert
                    btn={
                      <Button
                        variant="ghost"
                        className="group flex items-center gap-1 align-middle text-red-500 hover:text-red-700"
                        disabled={ids.length < 1}
                      >
                        <Trash2
                          size={18}
                          className="text-red-500 group-hover:text-red-700"
                        />
                        <span className="hidden md:inline">
                          Delete {ids.length}
                        </span>
                      </Button>
                    }
                    title="Do you really want to clear chat?"
                    onAccept={onClear}
                  />
                  {feed && (
                    <Button
                      variant="ghost"
                      className="group flex items-center gap-1 align-middle"
                      onClick={async () => {
                        await updateMemory(user.id, ids);
                        cancel();
                      }}
                    >
                      <Minimize2 size={18} />
                      <span className="hidden md:inline">
                        Summarize {ids.length}
                      </span>
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="group flex items-center gap-1 align-middle"
                        onClick={async () => {
                          cancel();
                        }}
                      >
                        <Forward size={18} />
                        <span className="hidden md:inline">
                          Forward {ids.length}
                        </span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>Forward to</DropdownMenuLabel>
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => forward("feed")}>
                          Feed
                        </DropdownMenuItem>
                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>
                            Workspaces
                          </DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                              {chatList
                                ?.filter((chat) => chat.kind === "workspace")
                                .map(({ id, name }) => (
                                  <DropdownMenuItem
                                    key={id}
                                    className="max-w-[400px]"
                                    onClick={() => forward(id)}
                                  >
                                    {name?.slice(0, 100)}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>
                            Data room
                          </DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                              {chatList
                                ?.filter((chat) => chat.kind === "dataroom")
                                .map(({ id, name }) => (
                                  <DropdownMenuItem
                                    key={id}
                                    className="max-w-[400px]"
                                    onClick={() => forward(id)}
                                  >
                                    {name?.slice(0, 100)}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Notes</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                              {chatList
                                ?.filter((chat) => chat.kind === "notes")
                                .map(({ id, name }) => (
                                  <DropdownMenuItem
                                    key={id}
                                    className="max-w-[400px]"
                                    onClick={() => forward(id)}
                                  >
                                    {name?.slice(0, 100)}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Books</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                              {chatList
                                ?.filter((chat) => chat.kind === "books")
                                .map(({ id, name }) => (
                                  <DropdownMenuItem
                                    key={id}
                                    className="max-w-[400px]"
                                    onClick={() => forward(id)}
                                  >
                                    {name?.slice(0, 100)}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>

                        <DropdownMenuSub>
                          <DropdownMenuSubTrigger>
                            Meetings
                          </DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                            <DropdownMenuSubContent className="max-h-screen overflow-y-scroll">
                              {chatList
                                ?.filter((chat) => chat.kind === "meeting")
                                .map(({ id, name }) => (
                                  <DropdownMenuItem
                                    key={id}
                                    className="max-w-[400px]"
                                    onClick={() => forward(id)}
                                  >
                                    {name?.slice(0, 100)}
                                  </DropdownMenuItem>
                                ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                        </DropdownMenuSub>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-muted-foreground text-center text-sm">
                  {ids.length > 0 && <>{ids.length} messages selected</>}
                </p>
                <div className="-mr-4 flex justify-end text-right">
                  <Button
                    variant="ghost"
                    className="group flex items-center gap-1 align-middle"
                    onClick={() => selectMsgAll(messages.map(({ id }) => id))}
                  >
                    <CheckCircle2 size={18} />
                    <span className="hidden md:inline">Select all</span>
                  </Button>
                  <Button
                    variant="ghost"
                    className="group flex items-center gap-1 align-middle"
                    onClick={cancel}
                  >
                    <X size={18} />
                    <span className="hidden md:inline">Cancel</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
