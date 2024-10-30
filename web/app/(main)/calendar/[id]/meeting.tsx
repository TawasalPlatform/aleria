"use client";
import { TopStories } from "@/app/(main)/actions/search-source";
import { Streaming } from "@/app/(main)/actions/stream";
import { Sources } from "@/app/(main)/workspaces/sources/[id]/sources";
import { HeaderTitle } from "@/components/header-title";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslations } from "@/i18n/provider";
import { Doc, ExtendedEvent, StrippedDoc, User } from "@aleria/db";
import { ChevronRight, User2 } from "lucide-react";

export const Meeting = ({
  event,
  user,
  initChunks,
  activeDocs,
  docList,
}: {
  user: User;
  event: ExtendedEvent;
  initChunks: Doc[];
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
}) => {
  const t = useTranslations();
  const paths = [
    {
      title: event?.title,
    },
  ];

  return (
    <div className="w-full">
      <header>
        <HeaderTitle className="basis-1/3" paths={paths} />
        <div className="text-muted-foreground text-sm font-normal">
          {t.format(t.calendar.fromTo, {
            start: <time>{t.formatDate(event.startAt, "MMM d, HH:mm")}</time>,
            end: <time>{t.formatDate(event.endAt, "MMM d, HH:mm")}</time>,
            diff: t.formatDistanceToNowStrict(event.startAt, {
              addSuffix: true,
            }),
          })}
        </div>
      </header>
      <div>
        <section className="mb-6 space-y-2">
          {event?.attendees.map(({ attendee }) => (
            <div key={attendee.id} className="flex items-center gap-2">
              <Avatar className="rounded-full">
                <AvatarFallback>
                  <User2 />
                </AvatarFallback>
              </Avatar>
              <p>{attendee?.name}</p>
            </div>
          ))}
        </section>
        <section className="mb-6">
          <h2 className="font-cinzel text-xl">{event?.purpose}</h2>
        </section>
        <section className="mb-6">
          <Streaming
            chatId={event.chatId}
            userId={user.id}
            initChunks={initChunks}
            event={event}
          />
        </section>
        <section className="mb-6 flex flex-col gap-2">
          <h2 className="mb-1 text-xl font-medium">{t.calendar.relatedNews}</h2>
          {event?.news && <TopStories news={JSON.parse(event.news)} />}
        </section>
        <section className="mb-6 flex flex-col gap-2">
          <h2 className="mb-1 text-xl font-medium">{t.calendar.agenda}</h2>
          {event?.agenda && (
            <ul>
              {event?.agenda.split("/").map((item) => (
                <li className="flex items-center gap-1 py-0.5" key={item}>
                  <ChevronRight size={16} className="shrink-0" /> {item}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="mb-6">
          <div className="flex w-full flex-col">
            <Sources
              chatId={event.chatId}
              userId={user.id}
              activeDocs={activeDocs}
              docList={docList}
              viewOnly
            />
          </div>
        </section>
      </div>
    </div>
  );
};
