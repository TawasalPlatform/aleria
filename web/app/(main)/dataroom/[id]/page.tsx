import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getAppDocs, getChatMessages } from "@aleria/db";

export default async function DataroomApp({
  params,
  searchParams: { fileName },
}: {
  params: { id: string };
  searchParams: { fileName?: string };
}) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const docList = await getAppDocs(params.id);

  return (
    <main className="flex min-h-screen flex-col pt-12 md:container md:h-full md:flex-row md:gap-4">
      <div className="max-w-1/3 sticky top-12 h-max basis-1/3 px-4 md:px-0">
        <Dataroom docList={docList} userId={user.id} chatId={params.id} />
      </div>
      <div className="bg-background z-0 flex grow flex-col md:basis-2/3">
        {chat && (
          <SelectProvider>
            <Chat
              id={chat.id}
              chat={chat}
              user={user}
              initialMessages={initialMessages}
              noContainer
            />
          </SelectProvider>
        )}
      </div>
    </main>
  );
}
