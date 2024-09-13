import { getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getTeamMessages } from "@aleria/db";

export default async function TeamFeed({
  params,
}: {
  params: { teamId: string };
}) {
  const user = await getMe();
  const messages = await getTeamMessages(params.teamId);
  const workspaces = await getWorkspacesList();

  return (
    <>
      <SelectProvider>
        <Chat
          user={user}
          feed
          initialMessages={messages}
          teamId={params.teamId}
          workspaces={workspaces}
        />
      </SelectProvider>
    </>
  );
}
