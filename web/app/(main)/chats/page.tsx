import { getChatsList, getMe } from "@/app/actions";
import Sidebar from "./sidebar";

export default async function Chats() {
  const user = await getMe();
  const chats = await getChatsList();

  return (
    <main className="flex h-screen flex-col pt-10">
      <div className="flex flex-col overflow-y-auto px-4 md:container md:h-full md:flex-row md:gap-4">
        <div className="basis-2/5">
          <Sidebar user={user} chats={chats} />
        </div>
        <section className="flex flex-col overflow-y-auto md:h-full md:basis-3/5"></section>
      </div>
    </main>
  );
}
