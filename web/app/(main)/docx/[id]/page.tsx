import { Editor } from "@/app/(main)/docx/[id]/editor";
import { Header } from "@/app/(main)/notes/header";
import { getChat, getMe, getWorkflowsList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats, getDocById } from "@aleria/db";
import { Metadata } from "next/types";

function unescapeNewlines(input: string): string {
  return input.replace(/\\n/g, "\n");
}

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

export default async function DocxPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workflows = await getWorkflowsList();
  const doc = await getDocById(params.id);

  return (
    <main className="flex grow flex-col gap-3 md:h-full md:flex-row">
      <section className="bg-background z-10 flex grow flex-col md:static md:basis-1/3">
        <Header chat={chat} />
        <SelectProvider workflows={workflows} chatList={chatList}>
          <Chat
            rights={chat.rights}
            chat={chat}
            user={user}
            initialMessages={initialMessages}
          />
        </SelectProvider>
      </section>
      <div className="bg-muted/50 animate-fadeIn sticky top-10 z-10 flex flex-col overflow-y-auto rounded-l-xl px-10 pt-10 md:h-[calc(100vh-40px)] md:shrink-0 md:grow md:basis-1/2">
        <Editor
          docId={params.id}
          content={unescapeNewlines(doc?.rawData || "")}
        />
      </div>
    </main>
  );
}
