import { TopStories } from "@/app/(main)/actions/search-source";
import { Streaming } from "@/app/(main)/actions/stream";
import { Chunk } from "@/app/(main)/chats/[id]/stream/actions";
import { Sources } from "@/app/(main)/workspaces/sources/[id]/sources";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ExtendedEvent, StrippedDoc, User } from "@aleria/db";
import { format, formatDistance } from "date-fns";
import { ChevronRight, User2 } from "lucide-react";
import Link from "next/link";

export const DroApp = ({
  event,
  user,
  initChunks,
  activeDocs,
  docList,
}: {
  user: User;
  event: ExtendedEvent;
  initChunks: Chunk[];
  activeDocs: StrippedDoc[];
  docList: StrippedDoc[];
}) => {
  return (
    <>
      <Accordion
        type="single"
        defaultValue="dro-app"
        collapsible
        className="w-full"
      >
        <AccordionItem value="dro-app" className="border-0">
          <AccordionTrigger
            className="border-0 py-3 text-left hover:no-underline md:mb-2"
            // @ts-expect-error dunno how to fix that + dont care
            iconClassName="sm:hidden"
          >
            <header>
              <h1 className="line-clamp-1 text-2xl font-semibold">
                <Link href="/calendar" className="text-primary">
                  calendar
                </Link>
                {event && " / "}
                {event?.title}
              </h1>
              <div className="text-muted-foreground text-sm font-normal">
                from <time>{format(event.startAt, "MMM d, HH:mm")}</time> to{" "}
                <time>{format(event.endAt, "MMM d, HH:mm")}</time> (in{" "}
                {formatDistance(new Date(), event.startAt)})
              </div>
            </header>
          </AccordionTrigger>
          <AccordionContent>
            {event?.attendees.length > 0 && (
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
            )}
            <section className="mb-6">
              <h2 className="font-cinzel text-xl">{event?.purpose}</h2>
            </section>
            <section className="mb-6">
              <Streaming
                chatId={event.chatId}
                userId={user.id}
                initChunks={initChunks}
              />
            </section>
            {event?.news && (
              <section className="mb-6 flex flex-col gap-2">
                <h2 className="mb-1 text-xl font-medium">News</h2>

                <TopStories news={JSON.parse(event.news)} />
              </section>
            )}
            <section className="mb-6 flex flex-col gap-2">
              <h2 className="mb-1 text-xl font-medium">Agenda</h2>
              <ul>
                {event?.agenda &&
                  event?.agenda.split(",").map((item) => (
                    <li className="flex items-center gap-1 py-0.5" key={item}>
                      <ChevronRight size={16} /> {item}
                    </li>
                  ))}
              </ul>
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
            </section>{" "}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </>
  );
};
