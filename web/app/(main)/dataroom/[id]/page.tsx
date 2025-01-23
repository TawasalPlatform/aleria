import { Header } from "@/app/(main)/dataroom/[id]/header";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { Hints } from "@/components/chat/hints";
import { SelectProvider } from "@/lib/chat/select";
import { getAppDocs, getChatMessages, getChats } from "@aleria/db";
import { Metadata } from "next";
import { Upload } from "../upload";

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

  return (
    <main className="flex grow flex-col">
      <Header docList={docList} user={user} chat={chat} />

      {docList.length === 1 && (
        <Hints className="w-2/4">
          <h2 className="mb-2 text-center text-2xl font-semibold">
            let's start with some sources
          </h2>
          <div className="flex justify-center">
            <Upload userId={user.id} basePath={chatDoc?.filePath}>
              upload files
            </Upload>
            {/* <Button
              variant="ghost"
              className="hover:bg-background hover:text-primary flex gap-1"
            >
              <Database size={18} /> new database
            </Button> */}
          </div>
        </Hints>
      )}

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
