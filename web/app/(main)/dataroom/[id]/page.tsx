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
    <main className="flex min-h-screen flex-col md:container md:h-full md:flex-row md:gap-4">
      <div className="max-w-1/3 sticky top-0 h-max basis-1/3 px-4 py-10 md:px-0">
        <Dataroom docList={docList} user={user} chat={chat} />
      </div>
      <div className="bg-background z-0 flex grow flex-col md:basis-2/3">
        {chat && (
          <SelectProvider workspaces={workspaces} chatList={chatList}>
            <Chat
              rights={chat.rights}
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
