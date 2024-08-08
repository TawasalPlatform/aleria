import { getFileContent } from "@/app/(main)/dataroom/actions";
import { Dataroom } from "@/app/(main)/dataroom/dataroom";
import { PdfViewer } from "@/app/(main)/dataroom/pdf-viewer";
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

  if (fileName) {
    const file = await getFileContent(user.id, fileName);
    const fileArray = Array.from(file);

    return (
      <main className="flex h-full">
        <div className="flex gap-4 overflow-y-auto px-4 md:container">
          <div className="flex basis-2/5 flex-col">
            <Dataroom docList={docList} userId={user.id} chatId={params.id} />
          </div>
          <div className="basis-3/5 overflow-y-auto">
            <PdfViewer file={fileArray} chatId={params.id} />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex h-full">
      <div className="flex flex-col gap-4 overflow-y-auto px-4 md:container md:flex-row">
        <div className="flex basis-1/5 md:basis-2/5">
          <Dataroom docList={docList} userId={user.id} chatId={params.id} />
        </div>
        <div className="basis-4/5 overflow-y-auto md:h-screen md:basis-3/5">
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
      </div>
    </main>
  );
}
