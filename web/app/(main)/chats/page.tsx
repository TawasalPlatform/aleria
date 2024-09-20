import Sidebar from "@/app/(main)/chats/sidebar";
import { getChatsList, getMe } from "@/app/actions";
import { PropsWithChildren } from "react";

export default async function ChatLayout({
  children,
  params,
}: PropsWithChildren<{ params: { id: string } }>) {
  const user = await getMe();

  const chats = await getChatsList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto px-4 pt-10 md:basis-1/3 md:px-0">
        <Sidebar user={user} chats={chats} hidden />
      </div>
      <section className="flex grow flex-col md:basis-2/3">{children}</section>
    </main>
  );
}
