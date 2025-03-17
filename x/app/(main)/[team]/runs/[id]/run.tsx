"use client";

import { ChatRoles, ExtendedMessage, User } from "@aleria/db";

import { Fragment, PropsWithChildren, useContext } from "react";

import { Fluid } from "@/app/(main)/[team]/runs/[id]/fluid";
import { Hints } from "@/components/chat/hints";
import { useChat } from "@/components/chat/use-chat";
import { groupMessages } from "@/lib/chat/group-messages";

import { AiMessage } from "@/components/chat/ai-message";
import { useTranslations } from "@/i18n/provider";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";

interface Props {
  initialMessages: ExtendedMessage[];
  user: User;
  runId: string;
  rights: ChatRoles;
}

const chatRoles = ["user", "assistant", "reflection", "assistant_th"];

function DateTitle({ date, children }: PropsWithChildren<{ date: string }>) {
  const t = useTranslations();

  if (date === "today") {
    return (
      <>
        <p className="text-foreground animate-in text-2xl font-bold uppercase sm:px-3 md:-ml-3">
          {t.today}
        </p>
        {children}
      </>
    );
  }

  return (
    <p className="text-foreground text-2xl font-bold uppercase sm:px-3 md:-ml-3">
      {t.formatDate(date, "EEEE, MMM d")}
    </p>
  );
}

export function Run({
  initialMessages,
  runId,
  user: me,
  rights,
  children,
}: PropsWithChildren<Props>) {
  const t = useTranslations();

  const { messages, setMessages, setStreaming, isStreaming, stop } = useChat({
    initialMessages,
    chatId: runId,
  });

  const { isSelecting } = useContext(SelectContext);

  return (
    <>
      <div
        id="ds-area"
        className={cn(
          "area flex h-full grow flex-col gap-3 px-2 pb-20 md:container md:px-5",
          isSelecting && "select-none",
        )}
      >
        {!messages.length
          ? children || <Hints />
          : Object.entries(groupMessages(messages)).map(
              ([date, messages], i) => {
                return (
                  <Fragment key={date + i}>
                    <DateTitle date={date} />
                    {messages.map((message) => {
                      const { content, id, role, user } = message;

                      const isCollab = !!user?.email && me.email !== user.email;
                      return (
                        <Fragment key={id}>
                          {!chatRoles.includes(role) && content && (
                            <Fluid name={role} {...message} content={content} />
                          )}

                          {["assistant", "reflection"].includes(role) && (
                            <AiMessage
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
    </>
  );
}
