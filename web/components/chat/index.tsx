"use client";

import OneIhc from "@/app/(main)/fluid/oneihc";
import { user_attachments as Attachments } from "@/app/(main)/fluid/user_attachments";
import { AiMessage } from "@/components/chat/ai-message";
import { Fluid } from "@/components/chat/fluid";
import { getLogo, Hints } from "@/components/chat/hints";
import { Input } from "@/components/chat/input";
import { SelectPanel } from "@/components/chat/select-panel";
import { ThMessage } from "@/components/chat/th-message";
import { useChat } from "@/components/chat/use-chat";
import { UserMessage } from "@/components/chat/user-message";
import { useTranslations } from "@/i18n/provider";
import { groupMessages } from "@/lib/chat/group-messages";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import {
  ChatRoles,
  Chat as ChatType,
  ExtendedMessage,
  UserWithRoles,
} from "@aleria/db";
import { Fragment, PropsWithChildren, useContext } from "react";

interface Props {
  initialMessages: ExtendedMessage[];
  user: UserWithRoles;
  rights: ChatRoles;
  chat?: ChatType;
  feed?: boolean;
  hints?: JSX.Element;
}

const chatRoles = ["user", "assistant", "reflection", "assistant_th"];

function DateTitle({ date, children }: PropsWithChildren<{ date: string }>) {
  const t = useTranslations();

  if (date === "today") {
    return (
      <>
        <p className="text-foreground animate-in text-3xl font-extrabold uppercase sm:px-3 md:-ml-3">
          {t.today}
        </p>
        {children}
      </>
    );
  }

  return (
    <p className="text-foreground text-3xl font-extrabold uppercase sm:px-3 md:-ml-3">
      {t.formatDate(date, "EEEE, MMM d")}
    </p>
  );
}

export function Chat({
  initialMessages,
  chat,
  user: me,
  rights,
  feed,
  hints,
  children,
}: PropsWithChildren<Props>) {
  const { messages, setMessages, setStreaming, isStreaming, stop } = useChat({
    initialMessages,
    chatId: chat?.id,
    feed,
  });

  const { isSelecting } = useContext(SelectContext);

  return (
    <>
      <div
        id="ds-area"
        className={cn(
          "area flex h-full grow flex-col gap-3 px-2 pb-2 pt-4 md:container md:px-5",
          isSelecting && "select-none",
        )}
      >
        {!messages.length
          ? children || <Hints logo={getLogo(me)}>{hints}</Hints>
          : Object.entries(groupMessages(messages)).map(
              ([date, messages], i) => {
                return (
                  <Fragment key={date + i}>
                    <DateTitle date={date}>
                      {me.roles.includes("1ihc") && <OneIhc />}
                    </DateTitle>
                    {messages.map((message) => {
                      const { content, id, role, user } = message;

                      const isCollab = !!user?.email && me.email !== user.email;

                      return (
                        <Fragment key={id}>
                          {!chatRoles.includes(role) && content && (
                            <Fluid name={role} {...message} content={content} />
                          )}

                          {["user_attachments"].includes(role) && (
                            <Attachments
                              attachments={
                                JSON.parse(message.content!).attachments
                              }
                            />
                          )}

                          {["user"].includes(role) && (
                            <UserMessage
                              rights={rights}
                              kind={chat?.kind}
                              key={id}
                              {...message}
                              isCollab={isCollab}
                              setMessages={setMessages}
                            />
                          )}

                          {["assistant", "reflection"].includes(role) && (
                            <AiMessage
                              rights={rights}
                              kind={chat?.kind}
                              key={id}
                              {...message}
                              messages={messages}
                              setMessages={setMessages}
                              setStreaming={setStreaming}
                              isStreaming={isStreaming}
                            />
                          )}

                          {["assistant_th"].includes(role) && (
                            <ThMessage
                              rights={rights}
                              key={id}
                              {...message}
                              messages={messages}
                              setMessages={setMessages}
                              setStreaming={setStreaming}
                            />
                          )}
                        </Fragment>
                      );
                    })}
                  </Fragment>
                );
              },
            )}
      </div>

      {rights !== "read" && (
        <>
          {isSelecting ? (
            <SelectPanel user={me} chat={chat} messages={messages} />
          ) : (
            (!feed || messages.length > 0) && (
              <Input
                chat={chat}
                isStreaming={isStreaming}
                chatId={chat?.id}
                stop={stop}
                user={me}
              />
            )
          )}
        </>
      )}
    </>
  );
}
