"use client";

import { updateMemory } from "@/app/(main)/chats/actions";
import { useUserEvents } from "@/app/(main)/feed/use-user";
import { Actions } from "@/components/chat/actions";
import { Alert } from "@/components/chat/alert";
import { Attach } from "@/components/chat/attach";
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
  Minimize2,
  PauseIcon,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import React, {
  FormEvent,
  PropsWithChildren,
  ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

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
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { model: selectedModel } = useModel();

  const model = defaultModel || selectedModel;

  const { isBottom, scrollToEnd } = useScroll({
    scrollToBottomOnMount: noScrollDownOnMount ? false : true,
  });

  const {
    messages,
    handleSubmit,
    stop,
    isLoading,
    setMessages,
    attachments,
    setAttachments,
  } = useChat({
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

  return (
    <div className={cn("relative flex h-full grow flex-col pt-10")}>
      <div
        className={cn(
          "flex grow flex-col justify-end gap-3 px-4 md:px-0",
          !noContainer && "md:container",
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
            "sticky bottom-0 z-50 flex w-full flex-col items-center",
          )}
        >
          <Button
            className={cn(
              "hover:text-primary text-muted-foreground/50 invisible h-8 rounded-full border-0 bg-transparent hover:bg-transparent",
              !isBottom && "visible",
            )}
            variant="outline"
            size="icon"
            type="button"
            onClick={scrollToEnd}
          >
            <ChevronDown size={20} />
          </Button>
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
                  "bg-background relative flex w-full flex-col px-2 pb-5 pt-2 sm:bg-inherit sm:pb-2 sm:pt-0",
                  noContainer ? "w-full md:px-4" : "max-w-prose",
                )}
              >
                <div className="focus-within:border-primary bg-background w-full rounded-3xl border px-1">
                  {attachments.length > 0 && (
                    <div className="flex items-center gap-2 px-2 pt-2">
                      {attachments.map(({ name, preview }, index) => (
                        <div className="group relative rounded-3xl" key={name}>
                          <Button
                            className="invisible absolute right-0 h-8 w-8 rounded-full hover:bg-transparent hover:text-red-500 group-hover:visible"
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const newAttachments = attachments.filter(
                                (_, i) => i !== index,
                              );
                              setAttachments(newAttachments);
                            }}
                          >
                            <X size={18} className="text-red-500" />
                          </Button>
                          <Image
                            className="max-h-40 rounded-xl object-contain"
                            src={preview}
                            alt={name}
                            width={100}
                            height={100}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex w-full items-end">
                    <Attach update={setAttachments} />

                    <AutoTextarea
                      placeholder="what do you want to share with me?"
                      className="placeholder:text-muted-foreground/60 w-full rounded-none border-none px-0"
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
                        className="mb-1 shrink-0 rounded-full"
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
                        className="mb-1 shrink-0 rounded-full pl-0.5"
                        disabled={isEditing}
                      >
                        <ChevronRight size={26} className="text-muted" />
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            )
          ) : (
            <div className="border-border/50 bg-background w-full border-t p-2 pb-5 sm:pb-2">
              <div
                className={cn(
                  "flex items-center justify-between",
                  !noContainer && "md:container",
                )}
              >
                <div className="flex items-center gap-2">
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
                      disabled={ids.length < 1}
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
                </div>

                <div className="flex items-center gap-2">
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
