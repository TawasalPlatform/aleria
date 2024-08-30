import { DroApp } from "@/app/(main)/calendar/dro-app";
import { getChunks } from "@/app/(main)/chats/[id]/stream/actions";
import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import {
  getCalendarEvent,
  getChatDocs,
  getChatMessages,
  getChats,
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
  const chatList = await getChats(user.id);

  return (
    <main className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
      <div className="bg-background sticky top-0 z-10 overflow-y-auto pt-12 md:h-screen md:basis-1/3">
        {event && (
          <DroApp
            user={user}
            event={event}
            initChunks={initChunks}
            activeDocs={chatDocs}
            docList={docList}
          />
        )}
      </div>
      <div className="flex grow flex-col md:basis-2/3">
        {chat && initialMessages && (
          <SelectProvider>
            <Chat
              id={chat.id}
              chat={chat}
              user={user}
              initialMessages={initialMessages}
              noContainer
              chatList={chatList}
            />
          </SelectProvider>
        )}
      </div>
    </main>
  );
}
