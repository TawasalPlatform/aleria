import { DroApp } from "@/app/(main)/calendar/dro-app";
import { getChunks } from "@/app/(main)/chats/[id]/stream/actions";
import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import {
  getCalendarEvent,
  getChatDocs,
  getChatMessages,
  getUserDocs,
} from "@aleria/db";

export default async function CalendarEvent({
  params,
}: {
  params: { eventId: string };
}) {
  const user = await getMe();
  const event = await getCalendarEvent(params.eventId);
  const chat = await getChat(event.chatId);
  const initialMessages = await getChatMessages(event.chatId);
  const initChunks = await getChunks(event.chatId);
  const docList = await getUserDocs(user.id);
  const chatDocs = await getChatDocs(event.chatId);

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
        <section className="h-max w-full shrink-0 basis-2/5 flex-col md:sticky md:top-12 md:basis-2/5">
          {event && (
            <DroApp
              user={user}
              event={event}
              initChunks={initChunks}
              activeDocs={chatDocs}
              docList={docList}
            />
          )}
        </section>
        <section className="flex flex-col md:h-full md:basis-3/5">
          {chat && initialMessages && (
            <SelectProvider>
              <Chat
                id={chat.id}
                chat={chat}
                user={user}
                initialMessages={initialMessages}
                noContainer
              />
            </SelectProvider>
          )}
        </section>
      </div>
    </main>
  );
}
