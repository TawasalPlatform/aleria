"use client";
// import { Sources } from "@/app/(main)/workspaces/sources/[id]/sources";
import { Collab } from "@/components/collab";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/provider";
import { Chat, ExtendedEvent, StrippedDoc, User } from "@aleria/db";
import { format, formatDistanceToNowStrict } from "date-fns";
import { UserPlus2 } from "lucide-react";

type Props = {
  event: ExtendedEvent;
  chat: Chat;
  user: User;
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
  members?: User[];
};

export function Header({ event, chat, user, members }: Props) {
  const t = useTranslations();
  const paths = [
    {
      title: event?.title,
    },
  ];

  return (
    <div className="bg-background border-b-muted sticky top-10 z-10 border-b">
      <div className="flex w-full items-center justify-between pb-1 pl-4 md:container md:px-4">
        <div className="flex items-center gap-2">
          <div className="gap-2">
            <HeaderTitle paths={paths} />

            <p className="text-muted-foreground text-sm font-normal">
              {t.from} <time>{format(event.startAt, "MMM d, HH:mm")}</time>
              &nbsp;
              {t.to} <time>{format(event.endAt, "MMM d, HH:mm")}</time>,&nbsp;
              {formatDistanceToNowStrict(event.startAt, { addSuffix: true })}
            </p>
          </div>
        </div>

        {/* <section className="flex w-full flex-col">
        <Sources
          chatId={event.chatId}
          userId={user.id}
          activeDocs={activeDocs}
          docList={docList}
          viewOnly
        />
      </section> */}
        <div className="text-right">
          {chat?.id && chat?.usersToChats && user.id === chat.userId && (
            <Collab
              owner={user}
              users={chat.usersToChats}
              chat={chat}
              asChild
              members={members}
            >
              <Button
                variant="ghost"
                className="rounded-full hover:bg-transparent hover:text-blue-500"
              >
                <UserPlus2 size={18} className="mr-1" />{" "}
                <p className="hidden md:block">invite</p>
              </Button>
            </Collab>
          )}
        </div>
      </div>
    </div>
  );
}
