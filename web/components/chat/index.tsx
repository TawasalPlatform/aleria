"use client";

import { useUserEvents } from "@/app/(main)/feed/use-user";
import { Actions } from "@/components/chat/actions";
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
import { cn } from "@/lib/utils";
import {
  Chat as ChatType,
  ExtendedMessage,
  Model,
  User,
  Workspace,
} from "@aleria/db";
import { ChevronDown, ChevronRight, PauseIcon } from "lucide-react";
import React, {
  FormEvent,
  PropsWithChildren,
  ReactNode,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { SelectPanel } from "./select-panel";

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
  workspaces?: Workspace[];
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
  workspaces,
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

  const { isSelecting } = useContext(SelectContext);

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

  const groupedMessages = useMemo(
    () => groupMessages(messages),
    [messages],
  ) as Record<string, ExtendedMessage[]>;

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
                        forwardedFromChatId,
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
                                  forwardedFromChatId={forwardedFromChatId}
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
                <SelectPanel
                  user={user}
                  chat={chat}
                  chatList={chatList}
                  feed={feed}
                  messages={messages}
                  workspaces={workspaces}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
