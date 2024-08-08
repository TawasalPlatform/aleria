import { getChat, getChatsList, getMe } from "@/app/actions";
import { PropsWithChildren } from "react";
import Sidebar from "../sidebar";

export default async function ChatLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const user = await getMe();

  const chat = await getChat(params.id);
  const chats = await getChatsList();

  return (
    <main className="flex h-screen flex-col pt-10">
      <div className="flex flex-col overflow-y-auto px-4 md:container md:h-full md:flex-row md:gap-4">
        <div className="md:basis-2/5">
          {chat && <Sidebar user={user} chat={chat} chats={chats} hidden />}
        </div>
        <section className="flex h-screen flex-col overflow-y-auto md:h-full md:basis-3/5">
          {children}
        </section>
      </div>
    </main>
  );
}
