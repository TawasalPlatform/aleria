import { getChat, getMe } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages } from "@aleria/db";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);

  return (
    chat && (
      <SelectProvider>
        <Chat
          id={chat.id}
          chat={chat}
          user={user}
          initialMessages={initialMessages}
          noContainer
        />
      </SelectProvider>
    )
  );
}
