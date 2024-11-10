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
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10 md:px-5">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto md:h-[calc(100vh-40px)] md:basis-1/3">
        {chat && <Sidebar user={user} chat={chat} chats={chats} hidden />}
      </div>
      <section className="flex grow flex-col md:basis-2/3">{children}</section>
    </main>
  );
}
