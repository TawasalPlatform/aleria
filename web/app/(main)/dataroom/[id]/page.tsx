import { Header } from "@/app/(main)/dataroom/[id]/header";
import { getTeam } from "@/app/(main)/teams/data";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getAppDocs, getChatMessages, getChats } from "@aleria/db";
import { Metadata } from "next";
import { Init } from "./init";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const chat = await getChat(params.id);

  return {
    title: `${chat.name} @ aleria`,
  };
}

export default async function DataroomApp({
  params,
}: {
  params: { id: string };
}) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const messages = await getChatMessages(params.id);

  const docList = await getAppDocs(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  const chatDoc = docList.find(({ id }) => id === chat?.id);

  const team = await getTeam();

  return (
    <main className="flex grow flex-col">
      <Header docList={docList} user={user} chat={chat} members={team?.users} />

      <Init
        docList={docList}
        user={user}
        chatId={chat.id}
        basePath={chatDoc?.filePath}
      />

      {docList.length > 1 && (
        <SelectProvider workspaces={workspaces} chatList={chatList}>
          <Chat
            rights={chat.rights}
            chat={chat}
            user={user}
            initialMessages={messages}
          />
        </SelectProvider>
      )}
    </main>
  );
}
