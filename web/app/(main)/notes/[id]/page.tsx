import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChatMessages, getChats } from "@aleria/db";
import { SelectPanel } from "../../../../components/chat/select-panel";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const chat = await getChat(params.id);
  const initialMessages = await getChatMessages(params.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    chat && (
      <SelectProvider>
        <Chat
          id={chat.id}
          chat={chat}
          user={user}
          initialMessages={initialMessages}
          chatList={chatList}
          workspaces={workspaces}
          noContainer
          hints={[
            {
              title: "what is aleria v8",
              description: "and why aleria is executive level ai",
            },
            // {
            //   title: "search online",
            //   description: "for news from uae",
            // },
            // { title: "retrieve from my docs", description: "info about deal price" },
            // {
            //   title: "list all my employees",
            //   description: "and filter who have visa expiring",
            // },
          ]}
        >
          <SelectPanel user={user} feed={false} />
        </Chat>
      </SelectProvider>
    )
  );
}
