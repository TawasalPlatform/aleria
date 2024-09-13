import { getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChats, getFeed } from "@aleria/db";

export default async function Feed() {
  const user = await getMe();
  const messages = await getFeed(user.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <>
      {/* {messages && messages!.length > 0 ? ( */}
      <SelectProvider>
        <Chat
          user={user}
          feed
          initialMessages={messages}
          chatList={chatList}
          workspaces={workspaces}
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
        />
      </SelectProvider>
      {/* ) : (
        <Onboarding />
      )} */}
    </>
  );
}
