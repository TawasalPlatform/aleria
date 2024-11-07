import Sidebar from "@/app/(main)/notes/sidebar";
import { getChatsList, getMe } from "@/app/actions";
import TryFeedBanner from "@/components/banners/try-feed";

export default async function Chat() {
  const user = await getMe();

  const chats = await getChatsList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10 md:px-5">
      <div className="bg-background sticky top-10 z-10 overflow-y-auto md:basis-1/3 md:pt-10">
        <Sidebar user={user} chats={chats} />
      </div>
      <section className="sticky top-12 flex flex-col items-center justify-center px-2 align-middle md:h-screen md:basis-2/3">
        <TryFeedBanner />
      </section>
    </main>
  );
}
