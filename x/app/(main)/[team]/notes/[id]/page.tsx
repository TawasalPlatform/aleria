import { Header } from "@/app/(main)/[team]/notes/header";
import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats } from "@aleria/db";

export default async function ChatPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);

  return (
    <section className="bg-background z-10 flex grow flex-col md:static md:basis-3/4">
      <Header chat={chat} />
      <SelectProvider chatList={chatList}>
        <Chat
          rights={chat.rights}
          chat={chat}
          user={user}
          initialMessages={initialMessages}
        />
      </SelectProvider>
    </section>
  );
}
