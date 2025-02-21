import { Header } from "@/app/(main)/notes/header";
import { getChat, getMe, getWorkflowsList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats } from "@aleria/db";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const chat = await getChat(params.id);

  return {
    title: `${chat.name} @ aleria`,
  };
}

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workflows = await getWorkflowsList();

  return (
    <section className="bg-background z-10 flex grow flex-col md:static md:basis-3/4">
      <Header chat={chat} />
      <SelectProvider workflows={workflows} chatList={chatList}>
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
