import Sidebar from "@/app/(main)/notes/sidebar";
import { getChatsList, getMe } from "@/app/actions";

export default async function Chat() {
  const user = await getMe();

  const chats = await getChatsList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto md:basis-1/3 md:pt-10">
        <Sidebar user={user} chats={chats} />
      </div>
      <section className="flex grow flex-col md:basis-2/3"></section>
    </main>
  );
}
