import { getChat, getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import {
  getChatMessages,
  getChats,
  getChatsCount,
  getGmailsByUserId,
} from "@aleria/db";
import { getGmailAuthLink } from "../actions";
import { EmailList } from "../list";

export default async function MailApp(props: {
  searchParams?: Promise<{
    query?: string;
    offset?: string;
  }>;
  params: {
    id: string;
  };
}) {
  const searchParams = await props.searchParams;
  const params = new URLSearchParams(searchParams);
  const query = params.get("search") || "";

  const user = await getMe();
  const chat = await getChat(props.params.id);
  const chats = await getChats(user.id, "mail");
  const count = await getChatsCount(user.id, "mail");

  const offset = Number(params.get("offset")) || 20;

  const tokens = await getGmailsByUserId(user.id);
  const gmailAuthLink = await getGmailAuthLink();

  const initialMessages = await getChatMessages(props.params.id);
  const workspaces = await getWorkspacesList();

  return (
    <main className="flex min-h-screen flex-col md:container md:h-full md:flex-row md:gap-4">
      <div className="max-w-1/3 top-0 h-dvh basis-1/3 overflow-y-scroll px-4 py-10 md:px-0">
        <EmailList
          key={offset}
          chats={chats}
          currentChat={chat}
          count={count}
          query={query}
          offset={offset}
          gmailAuthLink={gmailAuthLink}
          tokens={tokens}
        />
      </div>
      <div className="bg-background z-0 flex grow flex-col md:basis-2/3">
        {chat && (
          <SelectProvider workspaces={workspaces} chatList={chats}>
            <Chat
              id={chat.id}
              chat={chat}
              rights={chat.rights}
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
