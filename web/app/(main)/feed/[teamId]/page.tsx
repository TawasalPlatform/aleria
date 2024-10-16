import { getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChats, getTeamMessages } from "@aleria/db";

export default async function TeamFeed({
  params,
}: {
  params: { teamId: string };
}) {
  const user = await getMe();
  const messages = await getTeamMessages(params.teamId);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <>
      <SelectProvider workspaces={workspaces} chatList={chatList}>
        <Chat
          rights="chat"
          user={user}
          feed
          initialMessages={messages}
          teamId={params.teamId}
        />
      </SelectProvider>
    </>
  );
}
