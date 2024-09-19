import { getChatsList, getMe } from "@/app/actions";
import Sidebar from "./sidebar";

export default async function Chats() {
  const user = await getMe();
  const chats = await getChatsList();

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
        <div className="max-w-[33%] bg-background sticky top-0 z-10 overflow-y-auto md:h-screen md:basis-1/3">
          <Sidebar user={user} chats={chats} />
        </div>
        <section className="flex flex-col md:h-full md:basis-2/3"></section>
      </div>
    </main>
  );
}
