import { Meeting } from "@/app/(main)/calendar/[id]/meeting";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import {
  getCalendarEvent,
  getChatDocs,
  getChatMessages,
  getChats,
  getChunks,
  getUserDocs,
} from "@aleria/db";

export default async function CalendarEvent({
  params,
}: {
  params: { id: string };
}) {
  const user = await getMe();
  const event = await getCalendarEvent(params.id);
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(event.chatId);

  const initChunks = await getChunks(event.chatId);
  const docList = await getUserDocs(user.id);
  const chatDocs = await getChatDocs(event.chatId);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10">
      <div className="sticky top-0 h-max w-full md:relative md:h-auto md:basis-1/3">
        <div className="scrollbar-hide relative top-0 h-[100vh] overflow-y-auto px-4 pt-10 md:sticky md:px-0">
          {event && (
            <Meeting
              user={user}
              event={event}
              chat={chat}
              initChunks={initChunks}
              activeDocs={chatDocs}
              docList={docList}
            />
          )}
        </div>
      </div>
      <div className="bg-background relative w-full md:basis-2/3">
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
