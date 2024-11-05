import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats } from "@aleria/db";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <SelectProvider workspaces={workspaces} chatList={chatList}>
      <Chat
        rights={chat.rights}
        chat={chat}
        user={user}
        initialMessages={initialMessages}
      />
    </SelectProvider>
  );
}
