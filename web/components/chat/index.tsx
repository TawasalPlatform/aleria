"use client";

import { updateMemory } from "@/app/(main)/agents/actions";
import { useUserEvents } from "@/app/(main)/feed/use-user";
import { Actions } from "@/components/chat/actions";
import { Alert } from "@/components/chat/alert";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { Hints } from "@/components/chat/hints";
import { Message } from "@/components/chat/message";
import { useAgentEvents } from "@/components/chat/use-agent";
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
import { Agent, User } from "@/types/common";
import { ExtendedMessage } from "@aleria/db";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Minimize2,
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

type Props = PropsWithChildren<{
  id?: string;
  agent?: Agent;
  user?: User;
  header?: ReactNode;
  feed?: boolean;
  noHints?: boolean;
  noContainer?: boolean;
  noTextarea?: boolean;
  initialMessages: ExtendedMessage[];
}>;

const chatRoles = ["user", "assistant"];

function getContentWithoutFunctionCall(content: string) {
  const pattern = /<func[\s\S]*/;

  return content.replace(pattern, "");
}

export function Chat({
  agent,
  initialMessages = [],
  user,
  feed,
  noHints,
  noContainer,
  noTextarea,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { model } = useModel();
  const { isBottom, scrollToEnd } = useScroll({ scrollToBottomOnMount: true });

  const { messages, handleSubmit, isLoading, setMessages } = useChat({
    agentId: agent?.id || null,
    userId: user?.id,
    isActionsEnabled: true,
    model,
    feed,
    initialMessages,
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

  useAgentEvents();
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
        agentId: agent?.id || null,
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
    <div className={cn("relative flex grow flex-col", !noTextarea && "pt-5")}>
      <div
        className={cn(
          "flex grow flex-col justify-end gap-3 px-4",
          !noContainer && "md:container",
          !noTextarea && "pb-4 pt-12",
        )}
      >
        {!messages.length ? (
          <>{!noHints && <Hints textareaRef={textareaRef} />}</>
        ) : (
          <>
            {Object.entries(groupedMessages).map(([date, messages], i) => {
              return (
                <React.Fragment key={date + i}>
                  <p className="text-muted-foreground/50 bg-muted/30 mt-4 flex max-w-[650px] items-center self-center rounded-lg px-4 py-1 text-sm">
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
                                  agent={agent}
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
                  className="scrollbar-hide w-full rounded-[20px] backdrop-blur-xl"
                  rows={1}
                  autoFocus
                  name="message"
                  ref={textareaRef}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="absolute right-3 ml-2 rounded-[17px] pl-0.5"
                  disabled={isEditing}
                >
                  <ChevronRight size={26} className="text-muted" />
                </Button>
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
