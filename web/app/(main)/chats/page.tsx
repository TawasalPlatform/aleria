import Sidebar from "@/app/(main)/chats/sidebar";
import { getChatsList, getMe } from "@/app/actions";

export default async function Chat({ params }: { params: { id: string } }) {
  const user = await getMe();

  const chats = await getChatsList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto pt-10 md:basis-1/3">
        <Sidebar user={user} chats={chats} />
      </div>
      <section className="flex grow flex-col md:basis-2/3"></section>
    </main>
  );
}
