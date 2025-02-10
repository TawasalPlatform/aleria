"use client";

import { ChatRoles, ExtendedMessage, UserWithRoles } from "@aleria/db";

import { Fragment, PropsWithChildren, useContext } from "react";

import { Fluid } from "@/components/chat/fluid";
import { Hints } from "@/components/chat/hints";
import { Input } from "@/components/chat/input";
import { useChat } from "@/components/chat/use-chat";
import { groupMessages } from "@/lib/chat/group-messages";

import OneIhc from "@/app/(main)/fluid/oneihc";
import { AiMessage } from "@/components/chat/ai-message";
import { SelectPanel } from "@/components/chat/select-panel";
import { ThMessage } from "@/components/chat/th-message";
import { UserMessage } from "@/components/chat/user-message";
import { useTranslations } from "@/i18n/provider";
import { SelectContext } from "@/lib/chat/select";
import { cn } from "@/lib/utils";
import { Chat as ChatType } from "@aleria/db";

interface Props {
  initialMessages: ExtendedMessage[];
  user: UserWithRoles;
  chat?: ChatType;
  rights: ChatRoles;
  feed?: boolean;
}

const chatRoles = ["user", "assistant", "reflection", "assistant_th"];

function DateTitle({ date, children }: PropsWithChildren<{ date: string }>) {
  const t = useTranslations();

  if (date === "today") {
    return (
      <>
        <p className="text-foreground text-3xl font-extrabold uppercase">
          {t.today}
        </p>
        {children}
      </>
    );
  }

  return (
    <p className="text-foreground text-3xl font-extrabold uppercase">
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
          "area flex h-full grow flex-col gap-3 px-2 pb-2 md:container md:px-5",
          isSelecting && "select-none",
        )}
      >
        {!messages.length
          ? children || (
              <Hints logo={null}>
                {me.roles.includes("1ihc") && (
                  <section className="max-w-[97vw]">
                    <h1 className="leading-12 mb-4 flex basis-1/3 flex-col justify-end px-6 text-4xl font-light">
                      Find everything
                      <br /> you need within
                      <br />{" "}
                      <span className="font-semibold">the IHC universe</span>
                    </h1>
                    <OneIhc />
                  </section>
                )}
              </Hints>
            )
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

                          {["user"].includes(role) && (
                            <UserMessage
                              rights={rights}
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
            <Input
              user={me}
              chat={chat}
              isStreaming={isStreaming}
              chatId={chat?.id}
              stop={stop}
            />
          )}
        </>
      )}
    </>
  );
}
