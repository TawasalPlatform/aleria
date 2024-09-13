import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getAppDocs, getChatMessages, getChats } from "@aleria/db";

export default async function DataroomApp({
  params,
}: {
  params: { id: string };
}) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);

  const docList = await getAppDocs(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <main className="flex min-h-screen flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
      <div className="max-w-1/3 sticky top-12 h-max basis-1/3">
        <Dataroom docList={docList} userId={user.id} chatId={params.id} />
      </div>
      <div className="flex grow flex-col md:basis-2/3">
        {chat && (
          <SelectProvider>
            <Chat
              id={chat.id}
              chat={chat}
              user={user}
              initialMessages={initialMessages}
              workspaces={workspaces}
              chatList={chatList}
              noContainer
            />
          </SelectProvider>
        )}
      </div>
    </main>
  );
}
