import { DroApp } from "@/app/(main)/calendar/[id]/dro-app";
import { getChunks } from "@/app/(main)/calendar/actions";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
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
  params: { id: string };
}) {
  const user = await getMe();
  const event = await getCalendarEvent(params.id);
  const chat = await getChat(event.chatId);
  const initialMessages = await getChatMessages(event.chatId);

  const initChunks = await getChunks(event.chatId);
  const docList = await getUserDocs(user.id);
  const chatDocs = await getChatDocs(event.chatId);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <main className="flex min-h-screen flex-col md:container md:h-full md:flex-row md:gap-10">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto px-4 md:h-max md:basis-1/3">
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
          <SelectProvider workspaces={workspaces} chatList={chatList}>
            <Chat
              id={chat.id}
              rights={chat.rights}
              chat={chat}
              user={user}
              initialMessages={initialMessages}
              noContainer
            />
          </SelectProvider>
        )}
      </div>
    </main>
  );
}
