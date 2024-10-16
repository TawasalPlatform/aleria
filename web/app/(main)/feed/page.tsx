import { getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { translations } from "@/i18n/settings";
import { SelectProvider } from "@/lib/chat/select";
import { getChats, getFeed } from "@aleria/db";

export default async function Feed() {
  const user = await getMe();
  const messages = await getFeed(user.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();
  const t = await translations();

  return (
    <>
      <SelectProvider workspaces={workspaces} chatList={chatList}>
        <Chat
          user={user}
          rights="chat"
          feed
          initialMessages={messages}
          hints={[t.chat.hint]}
        />
      </SelectProvider>
      {/* ) : (
        <Onboarding />
      )} */}
    </>
  );
}
