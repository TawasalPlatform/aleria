import { PropsWithChildren } from "react";

import { getChatsList, getMe } from "@/app/actions";
import Sidebar from "./sidebar";

export const metadata = {
  title: "notes",
};

export default async function ChatsLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const chats = await getChatsList();

  return (
    <main className="flex grow flex-col md:container md:h-full md:flex-row md:gap-10 md:px-5">
      <div className="bg-background sticky top-10 overflow-y-auto md:h-[calc(100vh-40px)] md:shrink-0 md:grow md:basis-1/4">
        <Sidebar user={user} chats={chats} />
      </div>
      {children}
    </main>
  );
}
