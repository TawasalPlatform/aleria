import { Header } from "@/app/(main)/notes/header";
import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats } from "@aleria/db";
import { Metadata } from "next";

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

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  if (chat.name === "new note") {
    const userMessage = initialMessages.find((msg) => msg.role === "user");
    if (userMessage) {
      try {
        await fetch(`${process.env.JOBS_API_URL}/rename-chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messageId: userMessage.id,
            chatId: chat.id,
            userId: user.id,
          }),
        });
      } catch (error) {
        console.error("Failed to rename chat:", error);
      }
    }
  }

  return (
    <section className="bg-background z-10 flex grow flex-col md:static md:basis-3/4">
      <Header chat={chat} />
      <SelectProvider workspaces={workspaces} chatList={chatList}>
        <Chat
          rights={chat.rights}
          chat={chat}
          user={user}
          initialMessages={initialMessages}
        />
      </SelectProvider>
    </section>
  );
}
