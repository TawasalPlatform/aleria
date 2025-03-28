import { Header } from "@/app/(main)/calendar/[id]/header";
import { Recording } from "@/app/(main)/calendar/[id]/recording";
import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { getLogo, Hints } from "@/components/chat/hints";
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
  params: { id: string };
}) {
  const user = await getMe();
  const event = await getCalendarEvent(params.id);
  const chat = await getChat(params.id);
  const messages = await getChatMessages(params.id);

  const docList = await getUserDocs(user.id);
  const chatDocs = await getChatDocs(params.id);

  return (
    <main className="flex grow flex-col">
      <Header
        user={user}
        event={event}
        chat={chat}
        activeDocs={chatDocs}
        docList={docList}
      />

      {messages.length === 0 && (
        <Hints logo={getLogo(user)} className="w-2/4">
          <Recording key={params.id} chatId={event.chatId} userId={user.id} />
        </Hints>
      )}

      {messages && messages.length > 0 && chat && (
        <SelectProvider>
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
