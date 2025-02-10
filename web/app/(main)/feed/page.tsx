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
    <SelectProvider workspaces={workspaces} chatList={chatList}>
      {/* {user.roles.includes("1ihc") && (
        <a
          className={cn(
            "h-50 mt-8 flex flex-col items-stretch justify-between overflow-clip rounded-lg bg-blue-400/20 p-3 md:container",
          )}
          href="https://1ihc.aleria.com"
        >
          Find everything you need within the IHC universe
        </a>
      )} */}
      <Chat feed rights="chat" user={user} initialMessages={messages} />
    </SelectProvider>
  );
}
