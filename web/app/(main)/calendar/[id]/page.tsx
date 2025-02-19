import { Header } from "@/app/(main)/calendar/[id]/header";
import { Recording } from "@/app/(main)/calendar/[id]/recording";
import { getTeam } from "@/app/(main)/teams/data";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { getLogo, Hints } from "@/components/chat/hints";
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
  const chat = await getChat(params.id);
  const messages = await getChatMessages(params.id);

  const docList = await getUserDocs(user.id);
  const chatDocs = await getChatDocs(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  const team = await getTeam();

  return (
    <main className="flex grow flex-col">
      <Header
        user={user}
        event={event}
        chat={chat}
        activeDocs={chatDocs}
        docList={docList}
        members={team?.users}
      />

      {messages.length === 0 && (
        <Hints logo={getLogo(user)} className="w-2/4">
          <Recording key={params.id} chatId={event.chatId} userId={user.id} />
        </Hints>
      )}

      {messages && messages.length > 0 && chat && (
        <SelectProvider workspaces={workspaces} chatList={chatList}>
          <Chat
            rights={chat.rights}
            chat={chat}
            user={user}
            initialMessages={messages}
          />
        </SelectProvider>
      )}
    </main>
  );
}
