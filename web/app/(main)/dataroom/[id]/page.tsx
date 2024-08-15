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
      <main className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
        <div className="bg-background sticky top-0 z-10 overflow-y-auto pt-12 md:h-screen md:basis-2/5">
          <Dataroom docList={docList} userId={user.id} chatId={params.id} />
        </div>
        <div className="flex grow flex-col md:basis-3/5">
          <PdfViewer file={fileArray} chatId={params.id} />
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col px-4 pt-12 md:container md:h-full md:flex-row md:gap-4">
      <div className="bg-background sticky top-0 z-10 overflow-y-auto pt-12 md:h-screen md:basis-2/5">
        <Dataroom docList={docList} userId={user.id} chatId={params.id} />
      </div>
      <div className="flex grow flex-col md:basis-3/5">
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
